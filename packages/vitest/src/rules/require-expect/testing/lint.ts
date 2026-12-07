import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { requireExpectRule } from "../require-expect";

const config = [singleRuleConfig("vitest", "require-expect", requireExpectRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
