import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noUnknownRouteParamRule } from "../no-unknown-route-param";

export function lint(code: string, ignoredParams?: string[]): LintResult {
	const entry = ruleEntry(options(ignoredParams));
	const config = [singleRuleConfig("nestjs", "no-unknown-route-param", noUnknownRouteParamRule, entry)];

	return lintAndFix(code, config, "users.controller.ts");
}

function options(ignoredParams: string[] | undefined): unknown[] | undefined {
	if (ignoredParams === undefined) {
		return undefined;
	}

	return [{ ignoredParams }];
}
