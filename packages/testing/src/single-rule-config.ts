import type { Rule } from "@oxlint/plugins";
import type { Linter } from "eslint";
import tseslint from "typescript-eslint";

import { eslintRule } from "./eslint-rule";

/** An ESLint config that parses TypeScript files and turns on one rule, as `namespace/name`. */
export function singleRuleConfig(namespace: string, name: string, rule: Rule, entry: Linter.RuleEntry): Linter.Config {
	return {
		files: ["**/*.ts"],
		languageOptions: {
			parser: tseslint.parser,
			parserOptions: {
				ecmaVersion: "latest",
				sourceType: "module"
			},
			sourceType: "module"
		},
		plugins: {
			[namespace]: {
				rules: {
					[name]: eslintRule(rule)
				}
			}
		},
		rules: {
			[`${namespace}/${name}`]: entry
		}
	};
}
