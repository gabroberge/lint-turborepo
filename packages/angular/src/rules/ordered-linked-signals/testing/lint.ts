import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { orderedLinkedSignalsRule } from "../ordered-linked-signals";

const config = [singleRuleConfig("angular", "ordered-linked-signals", orderedLinkedSignalsRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
