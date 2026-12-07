import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noRedundantWiringTestRule } from "../no-redundant-wiring-test";

const config = [singleRuleConfig("vitest", "no-redundant-wiring-test", noRedundantWiringTestRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
