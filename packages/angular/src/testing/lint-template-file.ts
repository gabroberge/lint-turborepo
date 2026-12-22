import type { PluginRule } from "@gabroberge/oxlint-plugin";
import type { Linter } from "eslint";

import { lintTemplateFileResult } from "./lint-template-file-result";

/** The messages of the rule for `code`, linted as the template file `file`. See `lintTemplateFileResult`. */
export function lintTemplateFile(rule: PluginRule, code: string, file: string): Linter.LintMessage[] {
	return lintTemplateFileResult(rule, code, file).messages;
}
