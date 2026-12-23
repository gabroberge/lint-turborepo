import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { preferNoContentResponseRule } from "../prefer-no-content-response";

export interface Options {
	statusDecorators?: string[];
}

/**
 * What ESLint reports for `code` with the rule alone. Under the default
 * name, the code is no file of a TypeScript project; under the absolute path
 * of a file of a project, it is that file with `code` as its content.
 */
export function lint(code: string, filename = "users.controller.ts", options?: Options): LintResult {
	const entry = ruleEntry(optionList(options));
	const config = [singleRuleConfig("nestjs", "prefer-no-content-response", preferNoContentResponseRule, entry)];

	return lintAndFix(code, config, filename);
}

function optionList(options: Options | undefined): unknown[] | undefined {
	if (options === undefined) {
		return undefined;
	}

	return [options];
}
