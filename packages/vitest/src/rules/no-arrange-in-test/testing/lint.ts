import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noArrangeInTestRule } from "../no-arrange-in-test";

const config = [singleRuleConfig("vitest", "no-arrange-in-test", noArrangeInTestRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
