import type { PluginRule } from "@gabroberge/oxlint-plugin";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

/**
 * Lint `code` with the rule alone, as the TypeScript file `file`, in place
 * of its content on disk. The project of `file` types its templates.
 */
export function lintComponentFile(rule: PluginRule, code: string, file: string): LintResult {
	return lintAndFix(code, [singleRuleConfig("angular", rule.name, rule, "error")], file);
}
