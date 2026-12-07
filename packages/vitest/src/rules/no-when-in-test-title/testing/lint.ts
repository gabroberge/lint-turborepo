import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noWhenInTestTitleRule } from "../no-when-in-test-title";

const config = [singleRuleConfig("vitest", "no-when-in-test-title", noWhenInTestTitleRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
