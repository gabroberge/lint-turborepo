import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { requireShutdownHooksRule } from "../require-shutdown-hooks";

/**
 * What ESLint reports for `code` with the rule alone. Under the default
 * name, the code is no file of a TypeScript project, so an imported function
 * cannot be read; under the absolute path of a file of a project, it is read
 * from the project.
 */
export function lint(code: string, filename = "main.ts"): LintResult {
	const config = [singleRuleConfig("nestjs", "require-shutdown-hooks", requireShutdownHooksRule, "error")];

	return lintAndFix(code, config, filename);
}
