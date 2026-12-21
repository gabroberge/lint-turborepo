import type { Rule } from "@oxlint/plugins";
import type { Linter } from "eslint";

import { singleRuleConfig } from "./single-rule-config";

/**
 * A `singleRuleConfig` with typed linting, for a rule that reads the type
 * checker through `parserServices`. The linted file must exist on disk and be
 * included by the `tsconfig.json` of `tsconfigRootDir`; the code handed to the
 * linter replaces its content.
 */
export function typeAwareRuleConfig(
	namespace: string,
	name: string,
	rule: Rule,
	entry: Linter.RuleEntry,
	tsconfigRootDir: string
): Linter.Config {
	const config = singleRuleConfig(namespace, name, rule, entry);

	return {
		...config,
		languageOptions: {
			...config.languageOptions,
			parserOptions: {
				ecmaVersion: "latest",
				projectService: true,
				sourceType: "module",
				tsconfigRootDir
			}
		}
	};
}
