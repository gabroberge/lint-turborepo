import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { orderedInjectionsRule } from "../ordered-injections";

const config = [singleRuleConfig("angular", "ordered-injections", orderedInjectionsRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}

export function lintWithFunctionNames(code: string, functionNames: string[]): LintResult {
	const configured = [
		singleRuleConfig("angular", "ordered-injections", orderedInjectionsRule, ["error", { functionNames }])
	];

	return lintAndFix(code, configured, "index.ts");
}
