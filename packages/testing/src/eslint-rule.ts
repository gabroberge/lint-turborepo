import type { Rule } from "@oxlint/plugins";
import type { Rule as ESLintRule } from "eslint";

/** Hand an oxlint rule to ESLint's `Linter`, which runs the same rule API. */
export function eslintRule(rule: Rule): ESLintRule.RuleModule {
	return rule as unknown as ESLintRule.RuleModule;
}
