import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noForwardRefRule } from "../no-forward-ref";

export function lint(code: string): LintResult {
	const config = [singleRuleConfig("nestjs", "no-forward-ref", noForwardRefRule, "error")];

	return lintAndFix(code, config, "users.module.ts");
}
