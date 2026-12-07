import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noTestOutsideDescribeRule } from "../no-test-outside-describe";

const config = [singleRuleConfig("vitest", "no-test-outside-describe", noTestOutsideDescribeRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
