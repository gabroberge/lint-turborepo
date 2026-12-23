import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noUnprovidedInjectableRule } from "../no-unprovided-injectable";

/**
 * What ESLint reports for `code` with the rule alone. Under the default
 * name, the code is no file of a TypeScript project; under the absolute path
 * of a file of a project, it is that file with `code` as its content.
 */
export function lint(code: string, filename = "reports.service.ts"): LintResult {
	const config = [singleRuleConfig("nestjs", "no-unprovided-injectable", noUnprovidedInjectableRule, "error")];

	return lintAndFix(code, config, filename);
}
