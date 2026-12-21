import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, typeAwareRuleConfig } from "@gabroberge/oxlint-testing";

import { noTemplateMethodCallsRule } from "../no-template-method-calls";
import { fixtureDir } from "./fixture-dir";

const config = [
	typeAwareRuleConfig("angular", "no-template-method-calls", noTemplateMethodCallsRule, "error", fixtureDir)
];

/** Lint `code` as a component file of the typed fixture project, next to its `.html` fixtures. */
export function lint(code: string): LintResult {
	return lintAndFix(code, config, `${fixtureDir}/component.ts`);
}
