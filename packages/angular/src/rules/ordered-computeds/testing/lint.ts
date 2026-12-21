import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { orderedComputedsRule } from "../ordered-computeds";

const config = [singleRuleConfig("angular", "ordered-computeds", orderedComputedsRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
