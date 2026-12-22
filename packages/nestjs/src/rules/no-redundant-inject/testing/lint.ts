import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noRedundantInjectRule } from "../no-redundant-inject";

export function lint(code: string): LintResult {
	const config = [singleRuleConfig("nestjs", "no-redundant-inject", noRedundantInjectRule, "error")];

	return lintAndFix(code, config, "users.facade.ts");
}
