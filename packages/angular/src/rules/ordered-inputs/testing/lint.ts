import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { orderedInputsRule } from "../ordered-inputs";

const config = [singleRuleConfig("angular", "ordered-inputs", orderedInputsRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
