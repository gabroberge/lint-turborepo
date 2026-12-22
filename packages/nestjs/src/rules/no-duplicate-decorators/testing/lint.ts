import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noDuplicateDecoratorsRule } from "../no-duplicate-decorators";

export function lint(code: string, additionalDecorators?: string[]): LintResult {
	const entry = ruleEntry(options(additionalDecorators));
	const config = [singleRuleConfig("nestjs", "no-duplicate-decorators", noDuplicateDecoratorsRule, entry)];

	return lintAndFix(code, config, "users.controller.ts");
}

function options(additionalDecorators: string[] | undefined): unknown[] | undefined {
	if (additionalDecorators === undefined) {
		return undefined;
	}

	return [{ additionalDecorators }];
}
