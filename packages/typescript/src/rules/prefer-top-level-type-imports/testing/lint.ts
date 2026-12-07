import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { preferTopLevelTypeImportsRule } from "../prefer-top-level-type-imports";

const config = [
	{
		...singleRuleConfig("typescript", "prefer-top-level-type-imports", preferTopLevelTypeImportsRule, "error"),
		linterOptions: {
			reportUnusedDisableDirectives: "off" as const
		}
	}
];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
