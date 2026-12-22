import { calledName, callsInChain, importedValue, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON } from "../../../nest-decorator";
import { mergeValidations } from "./merge-validations";
import { uniformValidation } from "./uniform-validation";
import type { UploadValidation } from "./upload-validation";
import { validatorValidation } from "./validator-validation";

/**
 * What the pipe a call returns validates. Read for a chain written in place
 * on `new ParseFilePipeBuilder()`, bound to its value import from
 * `@nestjs/common`: `addMaxSizeValidator()` validates the size,
 * `addFileTypeValidator()` the type, `addValidator(validator)` what its
 * validator does. Any other call, a builder held by a variable included, may
 * return a pipe that validates anything.
 *
 * Resolves names in scope: call it while visiting.
 */
export function builderValidation(
	sourceCode: SourceCode,
	call: ESTree.CallExpression,
	validationPipes: ReadonlySet<string>
): UploadValidation {
	const calls = callsInChain(call);
	if (!startsFromBuilder(sourceCode, calls.at(-1))) {
		return uniformValidation("unknown");
	}

	return mergeValidations(calls.map((step) => stepValidation(sourceCode, step, validationPipes)));
}

function startsFromBuilder(sourceCode: SourceCode, first: ESTree.CallExpression | undefined): boolean {
	if (first === undefined) {
		return false;
	}

	const callee = unwrapExpression(first.callee);
	if (callee.type !== "MemberExpression") {
		return false;
	}

	const builder = unwrapExpression(callee.object);
	if (builder.type !== "NewExpression") {
		return false;
	}

	const imported = importedValue(sourceCode, unwrapExpression(builder.callee));

	return imported?.source === NEST_COMMON && imported.name === "ParseFilePipeBuilder";
}

function stepValidation(
	sourceCode: SourceCode,
	step: ESTree.CallExpression,
	validationPipes: ReadonlySet<string>
): UploadValidation {
	const [validator] = step.arguments;

	const name = calledName(step);
	if (name === null) {
		return uniformValidation("unknown");
	}

	switch (name) {
		case "addFileTypeValidator": {
			return { size: "absent", type: "declared" };
		}

		case "addMaxSizeValidator": {
			return { size: "declared", type: "absent" };
		}

		case "addValidator": {
			if (validator === undefined) {
				return uniformValidation("absent");
			}

			return validatorValidation(sourceCode, validator, validationPipes);
		}

		case "build": {
			return uniformValidation("absent");
		}

		default: {
			return uniformValidation("unknown");
		}
	}
}
