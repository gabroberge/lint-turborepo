import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noTypeOnlyInjectionRule } from "../no-type-only-injection";

export function lint(code: string): LintResult {
	const config = [singleRuleConfig("nestjs", "no-type-only-injection", noTypeOnlyInjectionRule, "error")];

	return lintAndFix(code, config, "users.facade.ts");
}
