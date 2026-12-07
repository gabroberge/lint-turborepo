import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noIdenticalTestBodyRule } from "../no-identical-test-body";

const config = [singleRuleConfig("vitest", "no-identical-test-body", noIdenticalTestBodyRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "example.spec.ts");
}
