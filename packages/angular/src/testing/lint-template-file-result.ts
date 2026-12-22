import * as templateParser from "@angular-eslint/template-parser";
import type { PluginRule } from "@gabroberge/oxlint-plugin";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { eslintRule, lintAndFix } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";

/**
 * The messages of the rule for `code`, and the code with their fixes
 * applied, linted as the template file `file` with angular-eslint's
 * template parser, in place of its content on disk. Its components are read
 * from disk.
 */
export function lintTemplateFileResult(rule: PluginRule, code: string, file: string): LintResult {
	const config: Linter.Config = {
		files: ["**/*.html"],
		languageOptions: { parser: templateParser },
		plugins: { angular: { rules: { [rule.name]: eslintRule(rule) } } },
		rules: { [`angular/${rule.name}`]: "error" }
	};

	return lintAndFix(code, [config], file);
}
