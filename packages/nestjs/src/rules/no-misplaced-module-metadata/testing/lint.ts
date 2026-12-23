import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noMisplacedModuleMetadataRule } from "../no-misplaced-module-metadata";

/**
 * What ESLint reports for `code` with the rule alone. Under the default
 * name, the code is no file of a TypeScript project, so the rule reads it
 * alone; under the absolute path of a file of a project, it reads the project.
 */
export function lint(code: string, filename = "users.module.ts"): LintResult {
	const config = [singleRuleConfig("nestjs", "no-misplaced-module-metadata", noMisplacedModuleMetadataRule, "error")];

	return lintAndFix(code, config, filename);
}
