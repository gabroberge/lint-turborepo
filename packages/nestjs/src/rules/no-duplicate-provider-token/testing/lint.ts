import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noDuplicateProviderTokenRule } from "../no-duplicate-provider-token";

export function lint(code: string): LintResult {
	const config = [singleRuleConfig("nestjs", "no-duplicate-provider-token", noDuplicateProviderTokenRule, "error")];

	return lintAndFix(code, config, "cache.module.ts");
}
