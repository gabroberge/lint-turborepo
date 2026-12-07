import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { orderedDtoTestGroupsRule } from "../ordered-dto-test-groups";

const config = [singleRuleConfig("vitest", "ordered-dto-test-groups", orderedDtoTestGroupsRule, "error")];

export function lint(code: string, filename = "example.spec.ts"): LintResult {
	return lintAndFix(code, config, filename);
}
