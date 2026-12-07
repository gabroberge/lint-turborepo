import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noAnonymousTypeArgumentRule } from "../no-anonymous-type-argument";

const config = [singleRuleConfig("typescript", "no-anonymous-type-argument", noAnonymousTypeArgumentRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
