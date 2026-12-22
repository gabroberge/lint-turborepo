import type { ESTree, SourceCode } from "@oxlint/plugins";

import { optionValue } from "../option/option-value";
import { mergeValidations } from "./merge-validations";
import { uniformValidation } from "./uniform-validation";
import type { UploadValidation } from "./upload-validation";
import { validatorValidation } from "./validator-validation";

/**
 * What `new ParseFilePipe(options)` validates: what the validators listed in
 * the array literal of `validators` do. A pipe without options, without
 * `validators` or with an empty array validates nothing.
 *
 * Resolves names in scope: call it while visiting.
 */
export function parseFilePipeValidation(
	sourceCode: SourceCode,
	pipe: ESTree.NewExpression,
	validationPipes: ReadonlySet<string>
): UploadValidation {
	const validators = optionValue(pipe.arguments[0], "validators");
	if (typeof validators === "string") {
		return uniformValidation(validators);
	}

	if (validators.type !== "ArrayExpression") {
		return uniformValidation("unknown");
	}

	return mergeValidations(
		validators.elements.flatMap((element) => {
			if (element === null) {
				return [];
			}

			return [validatorValidation(sourceCode, element, validationPipes)];
		})
	);
}
