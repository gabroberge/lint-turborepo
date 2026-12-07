import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { preferProtectedOutputsRule } from "../prefer-protected-outputs";

const config = [singleRuleConfig("angular", "prefer-protected-outputs", preferProtectedOutputsRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
