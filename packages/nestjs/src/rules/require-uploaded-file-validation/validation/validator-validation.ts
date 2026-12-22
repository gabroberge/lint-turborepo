import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { instanceValidation } from "./instance-validation";
import { uniformValidation } from "./uniform-validation";
import type { UploadValidation } from "./upload-validation";

/**
 * What one validator given to a `ParseFilePipe` validates: see
 * `instanceValidation` for `new X(…)`. A validator that is not created in
 * place, such as a variable or a spread, may validate anything.
 *
 * Resolves names in scope: call it while visiting.
 */
export function validatorValidation(
	sourceCode: SourceCode,
	validator: ESTree.Argument,
	validationPipes: ReadonlySet<string>
): UploadValidation {
	if (validator.type === "SpreadElement") {
		return uniformValidation("unknown");
	}

	const instance = unwrapExpression(validator);
	if (instance.type !== "NewExpression") {
		return uniformValidation("unknown");
	}

	return instanceValidation(sourceCode, instance, validationPipes);
}
