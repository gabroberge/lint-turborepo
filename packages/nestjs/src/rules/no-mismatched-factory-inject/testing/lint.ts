import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noMismatchedFactoryInjectRule } from "../no-mismatched-factory-inject";

export function lint(code: string): LintResult {
	const config = [singleRuleConfig("nestjs", "no-mismatched-factory-inject", noMismatchedFactoryInjectRule, "error")];

	return lintAndFix(code, config, "mailer.module.ts");
}
