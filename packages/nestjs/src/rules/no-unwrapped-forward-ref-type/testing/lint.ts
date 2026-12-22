import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noUnwrappedForwardRefTypeRule } from "../no-unwrapped-forward-ref-type";

export function lint(code: string): LintResult {
	const config = [
		singleRuleConfig("nestjs", "no-unwrapped-forward-ref-type", noUnwrappedForwardRefTypeRule, "error")
	];

	return lintAndFix(code, config, "users.service.ts");
}
