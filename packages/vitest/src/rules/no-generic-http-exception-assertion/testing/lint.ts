import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noGenericHttpExceptionAssertionRule } from "../no-generic-http-exception-assertion";

export function lint(code: string, options?: readonly unknown[], filename = "example.spec.ts"): LintResult {
	const config = [
		singleRuleConfig(
			"vitest",
			"no-generic-http-exception-assertion",
			noGenericHttpExceptionAssertionRule,
			ruleEntry(options)
		)
	];

	return lintAndFix(code, config, filename);
}
