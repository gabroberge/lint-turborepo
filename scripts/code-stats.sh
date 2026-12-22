#!/usr/bin/env bash
# Print a report of the monorepo's code statistics: by language, by category and by package.
# Requires: git, cloc, tokei, jq
#
# Only files tracked by Git are counted. Each file belongs to exactly one category, the first that
# matches:
#   fixtures      any file under a fixtures/ directory
#   specs         *.spec.ts
#   test helpers  the other sources of packages/testing, and of testing/, test/ and mock/ directories
#   production    the remaining files of packages/*/src
#   other         everything else: configuration, documentation, workflows
set -euo pipefail

for tool in git cloc tokei jq; do
	if ! command -v "$tool" >/dev/null 2>&1; then
		echo "✗ $tool is required but was not found in PATH." >&2
		exit 1
	fi
done

root="$(git rev-parse --show-toplevel)"
cd "$root"

# Both tools read a copy that holds the tracked files only, so they count the same set.
snapshot="$(mktemp -d)"
list="$(mktemp)"
trap 'rm -rf "$snapshot" "$list"' EXIT

# A tracked file deleted from the working tree has nothing to count.
while IFS= read -r -d '' file; do
	if [[ -f "$file" ]]; then
		printf '%s\0' "$file"
	fi
done < <(git ls-files -z) >"$list"

tracked=$(tr -cd '\0' <"$list" | wc -c | tr -d ' ')
tar --null -T "$list" -cf - | tar -xf - -C "$snapshot"

cd "$snapshot"

languages=$(tokei --hidden --no-ignore --output json . |
	jq -r 'to_entries[]
		| select(.key != "Total" and (.value.reports | length) > 0)
		| [.key, (.value.reports | length), .value.code, .value.comments, .value.blanks]
		| @tsv')

# cloc otherwise counts files with identical content once.
files=$(cloc --by-file --skip-uniqueness --json --quiet . |
	jq -r 'to_entries[]
		| select(.key != "header" and .key != "SUM")
		| [(.key | ltrimstr("./")), .value.code, .value.comment, .value.blank]
		| @tsv')

cd "$root"

echo "CODE STATISTICS"
echo "==============="
echo
printf '%-14s %s\n' "Repository" "$(basename "$root")"
printf '%-14s %s (%s)\n' "Revision" "$(git rev-parse --short HEAD)" "$(git rev-parse --abbrev-ref HEAD)"
printf '%-14s %s\n' "Tracked files" "$tracked"
printf '%-14s %s\n' "Tools" "$(tokei --version | cut -d' ' -f1-2), cloc $(cloc --version)"

awk -F'\t' '
	function percent(part, whole) {
		if (whole == 0) {
			return "    -"
		}

		return sprintf("%5.1f", 100 * part / whole)
	}

	function average(code, count) {
		if (count == 0) {
			return "     -"
		}

		return sprintf("%6.1f", code / count)
	}

	function ratio(part, whole) {
		if (whole == 0) {
			return "    -"
		}

		return sprintf("%5.2f", part / whole)
	}

	function rule(width,    line) {
		line = sprintf("%" width "s", "")
		gsub(/ /, "-", line)
		print line
	}

	function title(text) {
		print ""
		print text
		rule(length(text))
		print ""
	}

	# Sorts the keys of counts by descending count into order[1..size].
	function ranked(counts, order,    key, size, i, j, held) {
		size = 0

		for (key in counts) {
			order[++size] = key
		}

		for (i = 2; i <= size; i++) {
			held = order[i]

			for (j = i - 1; j >= 1 && counts[order[j]] < counts[held]; j--) {
				order[j + 1] = order[j]
			}

			order[j + 1] = held
		}

		return size
	}

	function category(path) {
		if (path ~ /(^|\/)fixtures\//) {
			return "fixtures"
		}

		if (path ~ /\.spec\.ts$/) {
			return "specs"
		}

		if (path !~ /^packages\/[^\/]+\/src\//) {
			return "other"
		}

		if (path ~ /^packages\/testing\// || path ~ /\/(testing|test|mock)\//) {
			return "helpers"
		}

		return "production"
	}

	function package(path,    parts) {
		if (split(path, parts, "/") > 2 && parts[1] == "packages") {
			return parts[2]
		}

		return "(root)"
	}

	function row(label, count, code, comments, blanks, share) {
		printf "%-16s %7d %9d %9d %9d %7s %9s\n", label, count, code, comments, blanks, share, average(code, count)
	}

	function header(label, share) {
		printf "%-16s %7s %9s %9s %9s %7s %9s\n", label, "Files", "Code", "Comments", "Blanks", share, "Code/file"
		rule(72)
	}

	FILENAME == ARGV[1] {
		languageFiles[$1] = $2
		languageCode[$1] = $3
		languageComments[$1] = $4
		languageBlanks[$1] = $5

		for (field = 2; field <= 5; field++) {
			languageTotal[field] += $field
		}

		next
	}

	{
		kind = category($1)
		owner = package($1)

		kindFiles[kind]++
		kindCode[kind] += $2
		kindComments[kind] += $3
		kindBlanks[kind] += $4

		ownerFiles[owner]++
		ownerCode[owner] += $2
		ownerComments[owner] += $3
		ownerBlanks[owner] += $4

		cell[owner, kind] += $2

		totalFiles++
		totalCode += $2
		totalComments += $3
		totalBlanks += $4
	}

	END {
		kinds = split("production specs helpers fixtures other", kindOrder, " ")
		kindLabel["production"] = "Production"
		kindLabel["specs"] = "Specs"
		kindLabel["helpers"] = "Test helpers"
		kindLabel["fixtures"] = "Fixtures"
		kindLabel["other"] = "Other"

		title("1. Languages (tokei)")
		header("Language", "Code %")
		size = ranked(languageCode, order)

		for (i = 1; i <= size; i++) {
			name = order[i]
			row(name, languageFiles[name], languageCode[name], languageComments[name], languageBlanks[name], percent(languageCode[name], languageTotal[3]))
		}

		rule(72)
		row("Total", languageTotal[2], languageTotal[3], languageTotal[4], languageTotal[5], percent(1, 1))

		title("2. Categories (cloc)")
		header("Category", "Code %")

		for (i = 1; i <= kinds; i++) {
			kind = kindOrder[i]
			row(kindLabel[kind], kindFiles[kind], kindCode[kind], kindComments[kind], kindBlanks[kind], percent(kindCode[kind], totalCode))
		}

		rule(72)
		row("Total", totalFiles, totalCode, totalComments, totalBlanks, percent(1, 1))

		title("3. Packages (cloc)")
		header("Package", "Code %")
		size = ranked(ownerCode, order)

		for (i = 1; i <= size; i++) {
			name = order[i]
			row(name, ownerFiles[name], ownerCode[name], ownerComments[name], ownerBlanks[name], percent(ownerCode[name], totalCode))
		}

		rule(72)
		row("Total", totalFiles, totalCode, totalComments, totalBlanks, percent(1, 1))

		title("4. Lines of code by package and category (cloc)")
		printf "%-16s %10s %9s %12s %9s %9s %10s\n", "Package", "Production", "Specs", "Test helpers", "Fixtures", "Other", "Test/prod"
		rule(81)

		for (i = 1; i <= size; i++) {
			name = order[i]
			tests = cell[name, "specs"] + cell[name, "helpers"] + cell[name, "fixtures"]
			printf "%-16s %10d %9d %12d %9d %9d %10s\n", name, cell[name, "production"], cell[name, "specs"], cell[name, "helpers"], cell[name, "fixtures"], cell[name, "other"], ratio(tests, cell[name, "production"])
		}

		rule(81)
		tests = kindCode["specs"] + kindCode["helpers"] + kindCode["fixtures"]
		printf "%-16s %10d %9d %12d %9d %9d %10s\n", "Total", kindCode["production"], kindCode["specs"], kindCode["helpers"], kindCode["fixtures"], kindCode["other"], ratio(tests, kindCode["production"])

		title("5. Test code against production code (cloc)")
		printf "%-34s %9d\n", "Production code lines", kindCode["production"]
		printf "%-34s %9d\n", "Test code lines", tests
		printf "%-34s %9s   specs + test helpers + fixtures\n", "Test lines per production line", ratio(tests, kindCode["production"])
		printf "%-34s %9s\n", "Spec lines per production line", ratio(kindCode["specs"], kindCode["production"])
		printf "%-34s %8s%%\n", "Test share of package code", percent(tests, tests + kindCode["production"])
		print ""
		print "Counted files: " totalFiles " by cloc, " languageTotal[2] " by tokei. Files in a format a tool does not recognise are left out."
		print "Test/prod is the number of test code lines (specs, test helpers and fixtures) per production code line."
	}
' <(printf '%s\n' "$languages") <(printf '%s\n' "$files")
