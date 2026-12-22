import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noResWithoutPassthroughRule } from "../no-res-without-passthrough";

export function lint(code: string): LintResult {
	const config = [singleRuleConfig("nestjs", "no-res-without-passthrough", noResWithoutPassthroughRule, "error")];

	return lintAndFix(code, config, "users.controller.ts");
}
