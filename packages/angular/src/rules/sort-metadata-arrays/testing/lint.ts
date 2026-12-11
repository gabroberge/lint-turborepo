import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { sortMetadataArraysRule } from "../sort-metadata-arrays";

const config = [singleRuleConfig("angular", "sort-metadata-arrays", sortMetadataArraysRule, "error")];

const orderSensitiveConfig = [
	singleRuleConfig("angular", "sort-metadata-arrays", sortMetadataArraysRule, ["error", { sortOrderSensitive: true }])
];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}

export function lintOrderSensitive(code: string): LintResult {
	return lintAndFix(code, orderSensitiveConfig, "index.ts");
}
