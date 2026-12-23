#!/usr/bin/env bash
# Release by hand: version the pending changesets, pack, push, publish to npm, then create the
# GitHub tags and releases. Running it is the authorization to release.
# Every step skips what is already done, so a run that failed is resumed by running it again.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
cd "$root"

die() {
	echo "release-packages: $*" >&2
	exit 1
}

changelog_section() {
	awk -v heading="## $2" '$0 == heading { found = 1; next } found && /^## / { exit } found' "$1"
}

[[ -z "$(git status --porcelain)" ]] || die "the working tree is not clean"

branch="$(git symbolic-ref --quiet --short HEAD)" || die "HEAD is not on a branch"

# publish.yml publishes on every push to master: a release pushed there would be published twice.
[[ "$branch" != "master" ]] || die "master is released by publish.yml, not by hand"

git fetch --quiet origin "$branch"
git merge-base --is-ancestor FETCH_HEAD HEAD || die "$branch is behind origin/$branch"

# Used by the changelog generator and by gh. Checked first, so a release is not published to npm
# and then left without its GitHub releases.
if [[ -z "${GITHUB_TOKEN:-}" ]]; then
	GITHUB_TOKEN="$(gh auth token)" || die "set GITHUB_TOKEN or sign in with gh"
	export GITHUB_TOKEN
fi

changesets="$(find .changeset -maxdepth 1 -name '*.md' ! -name README.md)"

if [[ -n "$changesets" ]]; then
	bunx changeset version

	# changeset version leaves the workspace versions recorded in bun.lock untouched.
	bun install

	git add --all
	git commit --message "chore: version packages"
else
	echo "release-packages: no pending changeset, nothing to version"
fi

bun run release:pack

commit="$(git rev-parse HEAD)"
sums=".release/$commit/SHA256SUMS"

git push origin "HEAD:refs/heads/$branch"

# release:pack leaves no tarball when every version is already on npm.
if [[ -f "$sums" ]]; then
	sha256sum --check --quiet "$sums"
	mapfile -t tarballs < <(awk '{ print $2 }' "$sums")

	for tarball in "${tarballs[@]}"; do
		echo "release-packages: publishing $tarball"
		bun publish --access public "$tarball"
	done
fi

mapfile -t packages < <(jq -r 'select(.private != true) | "\(input_filename | rtrimstr("/package.json")) \(.name) \(.version)"' packages/*/package.json)

for package in "${packages[@]}"; do
	read -r dir name version <<<"$package"
	tag="$name@$version"

	if gh release view "$tag" >/dev/null 2>&1; then
		continue
	fi

	notes="$(changelog_section "$dir/CHANGELOG.md" "$version")"
	[[ -n "$notes" ]] || die "$dir/CHANGELOG.md has no section for $version"

	gh release create "$tag" --target "$commit" --title "$tag" --notes "$notes"
done

git fetch --quiet --tags origin

echo "release-packages: ${commit:0:8} is released"
