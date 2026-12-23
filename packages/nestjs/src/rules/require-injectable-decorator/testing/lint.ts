import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { requireInjectableDecoratorRule } from "../require-injectable-decorator";

/**
 * What ESLint reports for `code` with the rule alone. Under the default
 * name, the code is no file of a TypeScript project; under the absolute path
 * of a file of a project, it is that file with `code` as its content.
 */
export function lint(code: string, filename = "mailer.ts"): LintResult {
	const config = [
		singleRuleConfig("nestjs", "require-injectable-decorator", requireInjectableDecoratorRule, "error")
	];

	return lintAndFix(code, config, filename);
}
