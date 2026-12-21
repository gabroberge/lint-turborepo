import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { orderedSignalsRule } from "../ordered-signals";

const config = [singleRuleConfig("angular", "ordered-signals", orderedSignalsRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
