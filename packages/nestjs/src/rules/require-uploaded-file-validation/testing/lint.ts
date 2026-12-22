import type { LintResult } from "@gabroberge/oxlint-testing";
import { lintAndFix, ruleEntry, singleRuleConfig } from "@gabroberge/oxlint-testing";

import { requireUploadedFileValidationRule } from "../require-uploaded-file-validation";

interface Options {
	requireTypeValidation?: boolean;
	sizeLimit?: string;
	validationDecorators?: string[];
	validationPipes?: string[];
}

export function lint(code: string, options?: Options): LintResult {
	const entry = ruleEntry(optionList(options));
	const config = [
		singleRuleConfig("nestjs", "require-uploaded-file-validation", requireUploadedFileValidationRule, entry)
	];

	return lintAndFix(code, config, "files.controller.ts");
}

function optionList(options: Options | undefined): unknown[] | undefined {
	if (options === undefined) {
		return undefined;
	}

	return [options];
}
