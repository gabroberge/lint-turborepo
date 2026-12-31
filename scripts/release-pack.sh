#!/usr/bin/env bash
# Build, pack and verify the packages whose version is not on npm yet, from the commit checked out.
# The tarballs written to .release/<commit>/ are the release: `bun publish <tarball>` reads nothing
# else, so what was verified here is what gets published. SHA256SUMS lists them, dependencies first.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
cd "$root"

die() {
	echo "release-pack: $*" >&2
	exit 1
}

registry="$(npm config get registry)"
registry="${registry%/}"

is_published() {
	local name="$1" version="$2" status

	# The document of one version is there as soon as it is published. The document listing every
	# version of a package can stay missing for a while after its first publication.
	status="$(curl --silent --output /dev/null --write-out '%{http_code}' "$registry/$name/$version")" || die "cannot reach the registry for $name@$version"

	case "$status" in
	200)
		return 0
		;;
	404)
		return 1
		;;
	*)
		die "cannot tell whether $name@$version is published (HTTP $status)"
		;;
	esac
}

# The build is the only heavy step. On a machine with Pueue it goes through the queue, unless this
# script is itself a queued task: a nested task would wait forever for its parent's slot.
run_heavy() {
	local task result

	if [[ -n "${PUEUE_GROUP:-}" ]] || ! command -v pueue >/dev/null; then
		"$@"
		return
	fi

	task="$(pueue add --print-task-id --working-directory "$root" --escape -- "$@")"
	pueue wait --quiet "$task"
	pueue log --full "$task"

	result="$(pueue status --json | jq -r --arg task "$task" '.tasks[$task].status.Done.result')"
	[[ "$result" == "Success" ]] || die "the build failed (pueue task $task)"
}

verify_tarball() {
	local tarball="$1" version="$2" files manifest entry

	files="$(tar -tzf "$tarball")"
	manifest="$(tar -xzOf "$tarball" package/package.json)"

	[[ "$(jq -r '.version' <<<"$manifest")" == "$version" ]] || die "$tarball does not carry version $version"

	if jq -e '[.dependencies, .peerDependencies, .optionalDependencies] | .. | strings | select(startswith("workspace:"))' <<<"$manifest" >/dev/null; then
		die "$tarball still has workspace: dependencies"
	fi

	while read -r entry; do
		grep -qxF "package/${entry#./}" <<<"$files" || die "$tarball lacks $entry, which its package.json points to"
	done < <(jq -r '[.main, .types, (.exports | .. | strings)] | map(select(. != null)) | unique[]' <<<"$manifest")

	echo "$files" | sed 's/^/    /'
}

[[ -z "$(git status --porcelain)" ]] || die "the working tree is not clean; commit the release first"

commit="$(git rev-parse HEAD)"
out=".release/$commit"

# Tarballs of an earlier run must not outlive it: some may have been published since.
rm -rf .release

publishable="$(jq -n '[inputs | select(.private != true) | {dir: (input_filename | rtrimstr("/package.json")), name, version, dependencies: (.dependencies // {} | keys)}]' packages/*/package.json)"

pending=()

while read -r name version; do
	if ! is_published "$name" "$version"; then
		pending+=("$name")
	fi
done < <(jq -r '.[] | "\(.name) \(.version)"' <<<"$publishable")

if ((${#pending[@]} == 0)); then
	echo "release-pack: every package version is already on npm"
	exit 0
fi

# Dependencies first, so a package is not on npm before the versions it pins.
release="$(jq --args '
	map(select(.name | IN($ARGS.positional[]))) as $selected
	| ($selected | INDEX(.name)) as $by_name
	| def depth: [$by_name[.].dependencies[] | select($by_name[.]) | depth] | (max // -1) + 1;
	$selected | sort_by(.name | depth)
' <<<"$publishable" "${pending[@]}")"

# Without a dist, a package the build skipped cannot be packed, and a tarball can only hold what
# this run built.
for manifest in packages/*/package.json; do
	rm -rf "$(dirname "$manifest")/dist"
done

mkdir -p "$out"

filters=()

for name in "${pending[@]}"; do
	filters+=("--filter=$name")
done

echo "release-pack: building ${pending[*]} at ${commit:0:8}"
run_heavy bunx turbo run build --force --concurrency=2 "${filters[@]}"

tarballs=()

while read -r dir name version; do
	tarball="$(cd "$dir" && bun pm pack --destination "$root/$out" --ignore-scripts --quiet)"
	tarball="$out/$(basename "$tarball")"

	echo "release-pack: $name@$version -> $tarball"
	verify_tarball "$tarball" "$version"

	tarballs+=("$tarball")
done < <(jq -r '.[] | "\(.dir) \(.name) \(.version)"' <<<"$release")

[[ "$(git rev-parse HEAD)" == "$commit" && -z "$(git status --porcelain)" ]] || die "the checkout changed during the build; the tarballs are not from $commit"

sha256sum "${tarballs[@]}" >"$out/SHA256SUMS"

# bun publish resolves a tarball path from the workspace root, whatever the current directory.
echo
echo "Verified tarballs of ${commit:0:8}. To publish them by hand, from the repository root:"
echo
echo "sha256sum --check --quiet $out/SHA256SUMS"

for tarball in "${tarballs[@]}"; do
	echo "bun publish --access public $tarball"
done
