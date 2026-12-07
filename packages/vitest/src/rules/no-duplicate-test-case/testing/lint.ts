import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noDuplicateTestCaseRule } from "../no-duplicate-test-case";

const config = [singleRuleConfig("vitest", "no-duplicate-test-case", noDuplicateTestCaseRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
