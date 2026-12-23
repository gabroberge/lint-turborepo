import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noMultipleProviderRegistrationsRule } from "../no-multiple-provider-registrations";

export interface Options {
	allowedProviders?: string[];
}

/**
 * What ESLint reports for `code` with the rule alone. Under the default
 * name, the code is no file of a TypeScript project; under the absolute path
 * of a file of a project, it is that file with `code` as its content.
 */
export function lint(code: string, filename = "users.module.ts", options?: Options): LintResult {
	const entry = ruleEntry(optionList(options));
	const config = [
		singleRuleConfig("nestjs", "no-multiple-provider-registrations", noMultipleProviderRegistrationsRule, entry)
	];

	return lintAndFix(code, config, filename);
}

function optionList(options: Options | undefined): unknown[] | undefined {
	if (options === undefined) {
		return undefined;
	}

	return [options];
}
