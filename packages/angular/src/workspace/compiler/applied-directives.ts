import type { TmplAstElement, TmplAstTemplate } from "@angular/compiler";
import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

/** A directive or a component that Angular applies to an element or a template. */
export interface AppliedDirective {
	declaration: ts.ClassDeclaration;
	/** The names of its inputs, as a template binds them. */
	inputs: readonly string[];
	selector: string | null;
}

/**
 * The directives and components that `component` applies to an element or a
 * template of its template: those whose selector matches it, and their host
 * directives.
 */
export function appliedDirectives(
	program: NgtscProgram,
	component: ts.ClassDeclaration,
	node: TmplAstElement | TmplAstTemplate
): AppliedDirective[] {
	const { ts } = angularCompiler();
	const directives = program.compiler.getTemplateTypeChecker().getDirectivesOfNode(component, node) ?? [];

	return directives.flatMap((directive) => {
		const declaration = directive.ref.node;
		if (!ts.isClassDeclaration(declaration)) {
			return [];
		}

		return [{ declaration, inputs: directive.inputs.propertyNames, selector: directive.selector }];
	});
}
