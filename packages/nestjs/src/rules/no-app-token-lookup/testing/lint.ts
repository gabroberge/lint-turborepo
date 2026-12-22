import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noAppTokenLookupRule } from "../no-app-token-lookup";

export function lint(code: string): LintResult {
	const config = [singleRuleConfig("nestjs", "no-app-token-lookup", noAppTokenLookupRule, "error")];

	return lintAndFix(code, config, "app.module.ts");
}
