import type { Linter } from "eslint";
import { Linter as ESLintLinter } from "eslint";

export interface LintResult {
	messages: Linter.LintMessage[];
	output: string;
}

const linter = new ESLintLinter({ configType: "flat" });

/** The messages ESLint reports for `code`, and the code once every fix is applied. */
export function lintAndFix(code: string, config: Linter.Config[], filename: string): LintResult {
	return {
		messages: linter.verify(code, config, { filename }),
		output: linter.verifyAndFix(code, config, { filename }).output
	};
}
