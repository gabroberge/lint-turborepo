import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noDuplicateRoutesRule } from "../no-duplicate-routes";

export function lint(code: string): LintResult {
	const config = [singleRuleConfig("nestjs", "no-duplicate-routes", noDuplicateRoutesRule, "error")];

	return lintAndFix(code, config, "users.controller.ts");
}
