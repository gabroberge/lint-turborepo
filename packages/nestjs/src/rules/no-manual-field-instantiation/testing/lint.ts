import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noManualFieldInstantiationRule } from "../no-manual-field-instantiation";

export function lint(code: string, options?: readonly unknown[]): LintResult {
	const config = [
		singleRuleConfig("nestjs", "no-manual-field-instantiation", noManualFieldInstantiationRule, ruleEntry(options))
	];

	return lintAndFix(code, config, "customer.service.ts");
}
