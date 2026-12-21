import * as templateParser from "@angular-eslint/template-parser";
import { eslintRule, lintAndFix } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";

import { noTemplateMethodCallsRule } from "../no-template-method-calls";

/**
 * The messages of the rule for `code`, linted as the template file `file`
 * with angular-eslint's template parser and `parserOptions`. The components
 * next to `file` are read from disk.
 */
export function lintTemplate(
	code: string,
	file: string,
	parserOptions: Readonly<Record<string, unknown>> = {}
): Linter.LintMessage[] {
	const config: Linter.Config = {
		files: ["**/*.html"],
		languageOptions: { parser: templateParser, parserOptions },
		plugins: { angular: { rules: { "no-template-method-calls": eslintRule(noTemplateMethodCallsRule) } } },
		rules: { "angular/no-template-method-calls": "error" }
	};

	return lintAndFix(code, [config], file).messages;
}
