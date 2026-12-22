import type { AST, TmplAstNode } from "@angular/compiler";
import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

/** What a component makes of a template: the same template file has one context per component that uses it. */
export interface TemplateContext {
	checker: ts.TypeChecker;
	/** The name of the component class. */
	component: string;
	/**
	 * What the linted file writes for the component: its template, and in a
	 * component file the bindings and listeners of its `host`. Their source
	 * spans are offsets in the linted file.
	 */
	nodes: readonly TmplAstNode[];
	/** The type Angular gives a node or an expression of `nodes`, or `null` when it gives none. */
	typeOf: (node: AST | TmplAstNode) => ts.Type | null;
}

/** The template context of `component` in `program`, over `nodes`. */
export function templateContext(
	program: NgtscProgram,
	component: ts.ClassDeclaration,
	nodes: readonly TmplAstNode[]
): TemplateContext {
	const typeChecker = program.compiler.getTemplateTypeChecker();

	return {
		checker: program.compiler.getCurrentProgram().getTypeChecker(),
		component: component.name?.text ?? "",
		nodes,
		typeOf(node) {
			const symbol = typeChecker.getSymbolOfNode(node, component);
			if (symbol === null) {
				return null;
			}

			return typeChecker.getTypeOfSymbol(symbol);
		}
	};
}
