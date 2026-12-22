#!/usr/bin/env bash
# Rewrite the paths of a package's coverage report relative to the repository root, so that a report
# restored from the Turbo cache matches the sources wherever the repository is checked out.
# Run from the package directory, after its tests.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)/"
report="coverage/coverage-final.json"

jq --arg root "$root" \
	'with_entries(.key |= ltrimstr($root) | .value.path |= ltrimstr($root))' \
	"$report" >"$report.tmp"

mv "$report.tmp" "$report"
