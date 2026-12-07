import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noInheritedPropertyTestMatrixRule } from "../no-inherited-property-test-matrix";

const config = [
	singleRuleConfig("vitest", "no-inherited-property-test-matrix", noInheritedPropertyTestMatrixRule, "error")
];

export function lint(code: string, filename = "example.spec.ts"): LintResult {
	return lintAndFix(code, config, filename);
}
