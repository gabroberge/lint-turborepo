import { decoratorTarget, namespacedIdentifierName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";
import { mergeValidations } from "../validation/merge-validations";
import { pipeValidation } from "../validation/pipe-validation";
import { uniformValidation } from "../validation/uniform-validation";
import type { UploadValidation } from "../validation/upload-validation";
import type { ValidationNames } from "./validation-names";

export interface UploadedFile {
	/** The first decorator that makes the parameter an uploaded file. */
	node: ESTree.Decorator;
	/** What the decorators of the parameter validate, together. */
	validation: UploadValidation;
}

/**
 * The parameters of a handler that receive uploaded files, one entry each,
 * in source order: those decorated with `@UploadedFile()` or
 * `@UploadedFiles()` of `@nestjs/common`, whose arguments are read as pipes,
 * or with a decorator whose name `names.decorators` lists.
 *
 * Resolves names in scope: call it while visiting.
 */
export function uploadedFiles(
	sourceCode: SourceCode,
	method: ESTree.MethodDefinition,
	names: ValidationNames
): UploadedFile[] {
	return method.value.params.flatMap((parameter) => {
		const decorators = parameter.decorators ?? [];
		const uploads = decorators.flatMap((decorator) => uploadDecorator(sourceCode, decorator, names));

		const [first] = uploads;
		if (first === undefined) {
			return [];
		}

		return [{ node: first.node, validation: mergeValidations(uploads.map((upload) => upload.validation)) }];
	});
}

function isListed(decorator: ESTree.Decorator, listed: ReadonlySet<string>): boolean {
	const target = unwrapExpression(decoratorTarget(unwrapExpression(decorator.expression)));
	const name = namespacedIdentifierName(target);

	return name !== null && listed.has(name);
}

/** What one decorator shows, when it makes its parameter an uploaded file. */
function uploadDecorator(sourceCode: SourceCode, node: ESTree.Decorator, names: ValidationNames): UploadedFile[] {
	const resolved = nestDecorator(sourceCode, node);

	if (resolved?.package === NEST_COMMON && (resolved.name === "UploadedFile" || resolved.name === "UploadedFiles")) {
		const pipes = resolved.arguments.map((argument) => pipeValidation(sourceCode, argument, names.pipes));

		return [{ node, validation: mergeValidations(pipes) }];
	}

	if (isListed(node, names.decorators)) {
		return [{ node, validation: uniformValidation("configured") }];
	}

	return [];
}
