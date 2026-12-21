import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { orderedOutputsRule } from "../ordered-outputs";

const config = [singleRuleConfig("angular", "ordered-outputs", orderedOutputsRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
