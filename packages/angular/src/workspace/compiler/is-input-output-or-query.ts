import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { isViewQuery } from "./is-view-query";

/**
 * Whether the member of the directive or component class is one of its
 * inputs, outputs or queries: declared with `input()`, `model()`,
 * `output()`, `viewChild()` and the other initializer APIs, with their
 * decorators, or listed in the `inputs`, `outputs` or `queries` of its
 * decorator. All come from its Angular metadata, but for the view queries
 * of `viewChild()` and `viewChildren()`, which it does not keep.
 */
export function isInputOutputOrQuery(program: NgtscProgram, directive: ts.ClassDeclaration, member: string): boolean {
	const metadata = program.compiler.getTemplateTypeChecker().getDirectiveMetadata(directive);
	if (metadata === null) {
		return false;
	}

	return (
		metadata.inputs.getByClassPropertyName(member) !== null ||
		metadata.outputs.getByClassPropertyName(member) !== null ||
		metadata.queries.includes(member) ||
		isViewQuery(program.compiler.getCurrentProgram().getTypeChecker(), directive, member)
	);
}
