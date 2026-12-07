import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noWhenInSuiteTitleRule } from "../no-when-in-suite-title";

const config = [singleRuleConfig("vitest", "no-when-in-suite-title", noWhenInSuiteTitleRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
