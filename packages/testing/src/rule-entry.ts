import type { Linter } from "eslint";

/** The rule entry of a lint config: "error", followed by the options when there are some. */
export function ruleEntry(options: readonly unknown[] | undefined): Linter.RuleEntry {
	if (options === undefined) {
		return "error";
	}

	return ["error", ...options] as Linter.RuleEntry;
}
