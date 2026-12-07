import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { preferImmutableResourceRule } from "../prefer-immutable-resource";

const config = [singleRuleConfig("angular", "prefer-immutable-resource", preferImmutableResourceRule, "error")];

export function lint(code: string): LintResult {
	return lintAndFix(code, config, "index.ts");
}
