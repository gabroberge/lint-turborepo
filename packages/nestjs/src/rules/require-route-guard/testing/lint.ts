import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { requireRouteGuardRule } from "../require-route-guard";

interface Options {
	guardDecorators?: string[];
	publicDecorators?: string[];
}

/**
 * What ESLint reports for `code` with the rule alone. Under the default
 * name, the code is no file of a TypeScript project, so the rule reads it
 * alone; under the absolute path of a file of a project, it reads the project.
 */
export function lint(code: string, options?: Options, filename = "users.controller.ts"): LintResult {
	const entry = ruleEntry(optionList(options));
	const config = [singleRuleConfig("nestjs", "require-route-guard", requireRouteGuardRule, entry)];

	return lintAndFix(code, config, filename);
}

function optionList(options: Options | undefined): unknown[] | undefined {
	if (options === undefined) {
		return undefined;
	}

	return [options];
}
