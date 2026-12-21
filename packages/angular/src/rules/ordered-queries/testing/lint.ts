import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { orderedQueriesRule } from "../ordered-queries";

const config = [singleRuleConfig("angular", "ordered-queries", orderedQueriesRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
