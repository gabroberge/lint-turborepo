import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noUnregisteredProviderExportsRule } from "../no-unregistered-provider-exports";

/**
 * What ESLint reports for `code` with the rule alone. Under the default
 * name, the code is no file of a TypeScript project, so the rule reads it
 * alone; under the absolute path of a file of a project, it reads the project.
 */
export function lint(code: string, filename = "users.module.ts"): LintResult {
	const config = [
		singleRuleConfig("nestjs", "no-unregistered-provider-exports", noUnregisteredProviderExportsRule, "error")
	];

	return lintAndFix(code, config, filename);
}
