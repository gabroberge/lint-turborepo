import type { TmplAstNode } from "@angular/compiler";
import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

/**
 * What the file of a component writes for it: its inline template, then the
 * bindings and listeners of its `host`. `null` when the class is not a
 * component.
 */
export function componentFileNodes(program: NgtscProgram, declaration: ts.ClassDeclaration): TmplAstNode[] | null {
	const typeChecker = program.compiler.getTemplateTypeChecker();
	const template = typeChecker.getTemplate(declaration);
	if (template === null) {
		return null;
	}

	const nodes: TmplAstNode[] = [];

	// A template with a path is a template file, linted on its own.
	if (program.compiler.getDirectiveResources(declaration)?.template?.path === null) {
		nodes.push(...template);
	}

	const host = typeChecker.getHostElement(declaration);
	if (host !== null) {
		nodes.push(...host.bindings, ...host.listeners);
	}

	return nodes;
}
