import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noAnonymousDeclarationTypeRule } from "../no-anonymous-declaration-type";

const config = [
	singleRuleConfig("typescript", "no-anonymous-declaration-type", noAnonymousDeclarationTypeRule, "error")
];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
