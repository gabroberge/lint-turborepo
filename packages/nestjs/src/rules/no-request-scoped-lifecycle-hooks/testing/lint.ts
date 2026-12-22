import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noRequestScopedLifecycleHooksRule } from "../no-request-scoped-lifecycle-hooks";

export function lint(code: string): LintResult {
	const config = [
		singleRuleConfig("nestjs", "no-request-scoped-lifecycle-hooks", noRequestScopedLifecycleHooksRule, "error")
	];

	return lintAndFix(code, config, "tenant-connection.ts");
}
