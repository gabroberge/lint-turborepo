import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { requireArraySpeciesRule } from "../require-array-species";

const config = [singleRuleConfig("typescript", "require-array-species", requireArraySpeciesRule, "warn")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
