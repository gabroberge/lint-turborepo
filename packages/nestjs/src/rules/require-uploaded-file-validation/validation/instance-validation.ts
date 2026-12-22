import { importedValue, namespacedIdentifierName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON } from "../../../nest-decorator";
import { uniformValidation } from "./uniform-validation";
import type { UploadValidation } from "./upload-validation";

/**
 * What `new X(…)` validates, as a validator or as a pipe other than
 * `ParseFilePipe`: the size for `MaxFileSizeValidator` and the type for
 * `FileTypeValidator`, both bound to their value import from
 * `@nestjs/common`; size and type, as `configured`, for a class whose name
 * `validationPipes` lists; nothing for any other class.
 *
 * Resolves names in scope: call it while visiting.
 */
export function instanceValidation(
	sourceCode: SourceCode,
	instance: ESTree.NewExpression,
	validationPipes: ReadonlySet<string>
): UploadValidation {
	const constructed = unwrapExpression(instance.callee);

	const imported = importedValue(sourceCode, constructed);
	if (imported?.source === NEST_COMMON && imported.name === "MaxFileSizeValidator") {
		return { size: "declared", type: "absent" };
	}

	if (imported?.source === NEST_COMMON && imported.name === "FileTypeValidator") {
		return { size: "absent", type: "declared" };
	}

	const name = namespacedIdentifierName(constructed);
	if (name !== null && validationPipes.has(name)) {
		return uniformValidation("configured");
	}

	return uniformValidation("absent");
}
