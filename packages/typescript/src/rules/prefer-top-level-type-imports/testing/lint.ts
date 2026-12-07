import { eslintRule } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { Linter as ESLintLinter } from "eslint";
import tseslint from "typescript-eslint";

import { preferTopLevelTypeImportsRule } from "../prefer-top-level-type-imports";

const linter = new ESLintLinter({ configType: "flat" });

export function lint(code: string): { messages: Linter.LintMessage[]; output: string } {
	const config: Linter.Config[] = [
		{
			files: ["**/*.ts"],
			languageOptions: {
				parser: tseslint.parser,
				parserOptions: {
					ecmaVersion: "latest",
					sourceType: "module"
				},
				sourceType: "module"
			},
			linterOptions: {
				reportUnusedDisableDirectives: "off"
			},
			plugins: {
				typescript: {
					rules: {
						"prefer-top-level-type-imports": eslintRule(preferTopLevelTypeImportsRule)
					}
				}
			},
			rules: {
				"typescript/prefer-top-level-type-imports": "error"
			}
		}
	];

	return {
		messages: linter.verify(code, config, { filename: "index.ts" }),
		output: linter.verifyAndFix(code, config, { filename: "index.ts" }).output
	};
}
