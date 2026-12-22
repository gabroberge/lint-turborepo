import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { noTemplateMethodCallsRule } from "../no-template-method-calls";
import { fixtureDir } from "./fixture-dir";

const config = [singleRuleConfig("angular", "no-template-method-calls", noTemplateMethodCallsRule, "error")];

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
export function lint(code: string): LintResult {
	return lintAndFix(code, config, `${fixtureDir}/component.ts`);
}
