import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noSpyOnOutsideBeforeEachRule } from "../no-spy-on-outside-before-each";

const config = [singleRuleConfig("vitest", "no-spy-on-outside-before-each", noSpyOnOutsideBeforeEachRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
