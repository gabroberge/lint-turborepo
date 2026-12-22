import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { requireTestingModuleCloseRule } from "../require-testing-module-close";

interface Aliases {
	closeAliases?: string[];
	createAliases?: string[];
}

export function lint(code: string, aliases?: Aliases): LintResult {
	const entry = ruleEntry(options(aliases));
	const config = [singleRuleConfig("nestjs", "require-testing-module-close", requireTestingModuleCloseRule, entry)];

	return lintAndFix(code, config, "users.service.spec.ts");
}

function options(aliases: Aliases | undefined): unknown[] | undefined {
	if (aliases === undefined) {
		return undefined;
	}

	return [aliases];
}
