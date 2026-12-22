import { constantString, importedValue, namespacedIdentifierName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON } from "../../../nest-decorator";
import type { Evidence } from "../evidence/evidence";
import { builderValidation } from "./builder-validation";
import { instanceValidation } from "./instance-validation";
import { parseFilePipeValidation } from "./parse-file-pipe-validation";
import { uniformValidation } from "./uniform-validation";
import type { UploadValidation } from "./upload-validation";

/**
 * What one argument of `@UploadedFile()` or `@UploadedFiles()` validates:
 * - `new ParseFilePipe(…)` of `@nestjs/common`: what its validators do;
 * - a `ParseFilePipeBuilder` chain: what its steps add;
 * - a name `validationPipes` lists, alone or under `new`: size and type, as
 *   `configured`;
 * - any other `new X(…)`, a name imported from `@nestjs/common` and a
 *   constant string, which is the file key: nothing;
 * - anything else, such as a variable, an imported class or a spread: it may
 *   validate anything.
 *
 * Resolves names in scope: call it while visiting.
 */
export function pipeValidation(
	sourceCode: SourceCode,
	argument: ESTree.Argument,
	validationPipes: ReadonlySet<string>
): UploadValidation {
	if (argument.type === "SpreadElement") {
		return uniformValidation("unknown");
	}

	const pipe = unwrapExpression(argument);

	if (pipe.type === "NewExpression") {
		return createdPipeValidation(sourceCode, pipe, validationPipes);
	}

	if (pipe.type === "CallExpression") {
		return builderValidation(sourceCode, pipe, validationPipes);
	}

	return uniformValidation(referencedPipeEvidence(sourceCode, pipe, validationPipes));
}

function createdPipeValidation(
	sourceCode: SourceCode,
	pipe: ESTree.NewExpression,
	validationPipes: ReadonlySet<string>
): UploadValidation {
	const imported = importedValue(sourceCode, unwrapExpression(pipe.callee));
	if (imported?.source === NEST_COMMON && imported.name === "ParseFilePipe") {
		return parseFilePipeValidation(sourceCode, pipe, validationPipes);
	}

	return instanceValidation(sourceCode, pipe, validationPipes);
}

function referencedPipeEvidence(
	sourceCode: SourceCode,
	pipe: ESTree.Expression,
	validationPipes: ReadonlySet<string>
): Evidence {
	const name = namespacedIdentifierName(pipe);
	if (name !== null && validationPipes.has(name)) {
		return "configured";
	}

	if (importedValue(sourceCode, pipe)?.source === NEST_COMMON || constantString(sourceCode, pipe) !== null) {
		return "absent";
	}

	return "unknown";
}
