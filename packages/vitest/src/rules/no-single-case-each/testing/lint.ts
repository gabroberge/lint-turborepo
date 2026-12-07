import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noSingleCaseEachRule } from "../no-single-case-each";

const config = [singleRuleConfig("vitest", "no-single-case-each", noSingleCaseEachRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
