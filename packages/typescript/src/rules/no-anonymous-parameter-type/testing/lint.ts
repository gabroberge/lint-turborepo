import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noAnonymousParameterTypeRule } from "../no-anonymous-parameter-type";

const config = [singleRuleConfig("typescript", "no-anonymous-parameter-type", noAnonymousParameterTypeRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
