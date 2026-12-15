import type { Rule } from "@oxlint/plugins";
import type { Linter } from "eslint";

import { eslintRule } from "./eslint-rule";
import { pluginConfig } from "./plugin-config";

/** An ESLint config that parses TypeScript files and turns on one rule, as `namespace/name`. */
export function singleRuleConfig(namespace: string, name: string, rule: Rule, entry: Linter.RuleEntry): Linter.Config {
	return pluginConfig(namespace, { rules: { [name]: eslintRule(rule) } }, { [name]: entry });
}
