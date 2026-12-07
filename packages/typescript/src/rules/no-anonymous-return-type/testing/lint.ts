import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noAnonymousReturnTypeRule } from "../no-anonymous-return-type";

const config = [singleRuleConfig("typescript", "no-anonymous-return-type", noAnonymousReturnTypeRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
