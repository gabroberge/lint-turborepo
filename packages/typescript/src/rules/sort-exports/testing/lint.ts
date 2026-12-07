import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { sortExportsRule } from "../sort-exports";

const config = [singleRuleConfig("typescript", "sort-exports", sortExportsRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
