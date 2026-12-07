import type { RuleOptions } from "./lint-with-eslint";

/** The rule entry of a lint config: the severity, then the options when the case has some. */
export function ruleSeverityAndOptions(options: [RuleOptions] | undefined): "error" | ["error", RuleOptions] {
	if (options === undefined) {
		return "error";
	}

	return ["error", ...options];
}
