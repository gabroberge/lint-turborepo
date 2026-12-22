import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { requireRouteGuardRule } from "../require-route-guard";

interface Options {
	guardDecorators?: string[];
	publicDecorators?: string[];
}

export function lint(code: string, options?: Options): LintResult {
	const entry = ruleEntry(optionList(options));
	const config = [singleRuleConfig("nestjs", "require-route-guard", requireRouteGuardRule, entry)];

	return lintAndFix(code, config, "users.controller.ts");
}

function optionList(options: Options | undefined): unknown[] | undefined {
	if (options === undefined) {
		return undefined;
	}

	return [options];
}
