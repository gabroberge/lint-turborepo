#!/usr/bin/env bash
# Configure GitHub repository security and the branch rulesets for master + dev.
# Requires: gh auth login (repo + admin:repo_hook scopes as needed), jq
set -euo pipefail

REPO="${1:-gabroberge/lint-turborepo}"
RULESET_NAME="Protected branches"
FORCE_PUSH_RULESET_NAME="No force push"
# ci-complete fails unless every other job of the CI workflow succeeds.
CI_CHECKS=(ci-complete)
# dev stays open to force pushes.
FORCE_PUSH_PROTECTED_BRANCHES=(master)
# Only checks reported by GitHub Actions satisfy the ruleset.
GITHUB_ACTIONS_APP_ID=15368
# The repository's admin role bypasses the rulesets; drop it from bypass_actors to hold admins to them too.
ADMIN_ROLE_ID=5
if [[ $# -le 1 ]]; then
	BRANCHES=(master dev)
else
	shift
	BRANCHES=("$@")
fi

json_array() {
	printf '%s\n' "$@" | jq -R . | jq -sc .
}

apply_ruleset() {
	local name="$1" branches="$2" rules="$3"
	echo "→ Applying the \"${name}\" ruleset…"

	local payload existing_id
	payload=$(jq -n \
		--arg name "$name" \
		--argjson admin "$ADMIN_ROLE_ID" \
		--argjson branches "$branches" \
		--argjson rules "$rules" \
		'{
			name: $name,
			target: "branch",
			enforcement: "active",
			conditions: { ref_name: { include: ($branches | map("refs/heads/" + .)), exclude: [] } },
			bypass_actors: [{ actor_id: $admin, actor_type: "RepositoryRole", bypass_mode: "always" }],
			rules: $rules
		}')

	existing_id=$(gh api "repos/${REPO}/rulesets" --jq ".[] | select(.name == \"${name}\") | .id")

	if [[ -n "$existing_id" ]]; then
		gh api --method PUT "repos/${REPO}/rulesets/${existing_id}" --input - <<<"$payload" >/dev/null
	else
		gh api --method POST "repos/${REPO}/rulesets" --input - <<<"$payload" >/dev/null
	fi
}

protect_branches() {
	local rules

	rules=$(jq -n \
		--argjson app "$GITHUB_ACTIONS_APP_ID" \
		--argjson checks "$(json_array "${CI_CHECKS[@]}")" \
		'[
			{ type: "deletion" },
			{ type: "required_signatures" },
			{
				type: "pull_request",
				parameters: {
					required_approving_review_count: 0,
					dismiss_stale_reviews_on_push: false,
					required_reviewers: [],
					require_code_owner_review: false,
					require_last_push_approval: false,
					required_review_thread_resolution: false,
					require_extra_approval_for_unattributed_changes: true,
					allowed_merge_methods: ["merge", "squash", "rebase"]
				}
			},
			{
				type: "required_status_checks",
				parameters: {
					strict_required_status_checks_policy: true,
					do_not_enforce_on_create: false,
					required_status_checks: ($checks | map({ context: ., integration_id: $app }))
				}
			}
		]')

	apply_ruleset "$RULESET_NAME" "$(json_array "${BRANCHES[@]}")" "$rules"

	apply_ruleset "$FORCE_PUSH_RULESET_NAME" \
		"$(json_array "${FORCE_PUSH_PROTECTED_BRANCHES[@]}")" \
		'[{ "type": "non_fast_forward" }]'
}

# The classic protection of a branch is removed only once the rulesets enforce every rule that replaces
# it, so the branch is never left without required checks.
remove_classic_protection() {
	local branch="$1" expected active

	expected='["deletion", "required_status_checks"]'
	if [[ " ${FORCE_PUSH_PROTECTED_BRANCHES[*]} " == *" ${branch} "* ]]; then
		expected='["deletion", "non_fast_forward", "required_status_checks"]'
	fi

	active=$(gh api "repos/${REPO}/rules/branches/${branch}" | jq -c \
		--argjson expected "$expected" \
		--argjson checks "$(json_array "${CI_CHECKS[@]}")" \
		'($expected - map(.type) | length == 0)
			and ($checks - [.[] | select(.type == "required_status_checks") | .parameters.required_status_checks[].context] | length == 0)')

	if [[ "$active" != "true" ]]; then
		echo "✗ The rulesets do not cover ${branch} yet: its classic protection is kept." >&2
		exit 1
	fi

	if ! gh api "repos/${REPO}/branches/${branch}/protection" >/dev/null 2>&1; then
		return
	fi

	echo "→ Removing the classic protection of ${branch}, replaced by the rulesets…"
	gh api --method DELETE "repos/${REPO}/branches/${branch}/protection"
}

echo "→ Repository: $REPO (branches: ${BRANCHES[*]})"

echo "→ Enabling Dependabot vulnerability alerts…"
gh api --method PUT "repos/${REPO}/vulnerability-alerts" >/dev/null

echo "→ Enabling Dependabot security update PRs…"
gh api --method PUT "repos/${REPO}/automated-security-fixes" >/dev/null

# GitHub exposes one toggle for both creating and approving PRs
# (`can_approve_pull_request_reviews`). It must be true or GITHUB_TOKEN
# cannot open the Changesets version PR. Nothing in the workflows submits
# a review; github-actions[bot] also cannot approve a PR it opened.
echo "→ Setting Actions workflow token to read-only by default (PR create allowed, no auto-approve in workflows)…"
gh api --method PUT "repos/${REPO}/actions/permissions/workflow" \
	--input - <<'EOF'
{
  "default_workflow_permissions": "read",
  "can_approve_pull_request_reviews": true
}
EOF

echo "→ Enabling secret scanning + push protection…"
gh api --method PATCH "repos/${REPO}" --input - <<'EOF'
{
  "default_branch": "dev",
  "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "enabled" }
  },
  "has_discussions": false,
  "has_projects": false,
  "allow_squash_merge": true,
  "allow_merge_commit": false,
  "allow_rebase_merge": false,
  "allow_auto_merge": true,
  "delete_branch_on_merge": true
}
EOF

echo "→ Restricting Actions to GitHub-owned + explicit allowlist…"
gh api --method PUT "repos/${REPO}/actions/permissions" --input - <<'EOF'
{
  "enabled": true,
  "allowed_actions": "selected",
  "github_owned_allowed": true,
  "verified_allowed": false
}
EOF

gh api --method PUT "repos/${REPO}/actions/permissions/selected-actions" --input - <<'EOF'
{
  "github_owned_allowed": true,
  "verified_allowed": false,
  "patterns_allowed": [
    "oven-sh/setup-bun@*",
    "changesets/action@*",
    "changesets/action/*@*"
  ]
}
EOF

protect_branches

for branch in "${BRANCHES[@]}"; do
	remove_classic_protection "$branch"
done

echo ""
echo "Done. Optional / UI-only:"
echo "  • Settings → Actions → Fork PR workflows → require approval for outside contributors"
echo "  • Rulesets → remove the admin bypass (stricter lockdown)"
echo ""
gh api "repos/${REPO}" -q '"Visibility: " + .visibility + " | Issues: " + (.has_issues|tostring)'
