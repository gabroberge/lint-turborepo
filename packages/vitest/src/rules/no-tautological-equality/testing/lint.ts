import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noTautologicalEqualityRule } from "../no-tautological-equality";

const config = [singleRuleConfig("vitest", "no-tautological-equality", noTautologicalEqualityRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
