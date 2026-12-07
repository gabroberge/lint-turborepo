import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noImplementationMockingRule } from "../no-implementation-mocking";

const config = [singleRuleConfig("vitest", "no-implementation-mocking", noImplementationMockingRule, "warn")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
