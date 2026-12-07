import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noConditionalReassignmentRule } from "../no-conditional-reassignment";

const config = [singleRuleConfig("typescript", "no-conditional-reassignment", noConditionalReassignmentRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
