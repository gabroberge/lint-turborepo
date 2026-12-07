import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noIfInTestTitleRule } from "../no-if-in-test-title";

const config = [singleRuleConfig("vitest", "no-if-in-test-title", noIfInTestTitleRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
