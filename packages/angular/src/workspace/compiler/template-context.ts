import type { AST, TmplAstNode } from "@angular/compiler";
import type { Symbol as AngularSymbol, BindingSymbol, ClassSymbol, NgtscProgram } from "@angular/compiler-cli";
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
	/**
	 * What Angular resolved a node or an expression of `nodes` to: a member,
	 * a template variable, a pipe, the directives of an element or those an
	 * input or an output binds to. `null` when it resolved nothing.
	 */
	symbolOf: (node: AST | TmplAstNode) => AngularSymbol | null;
	/** The TypeScript symbol that a symbol of `symbolOf` stands for, or `null` when it stands for none. */
	tsSymbolOf: (symbol: AngularSymbol | BindingSymbol | ClassSymbol) => ts.Symbol | null;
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
		symbolOf: (node) => typeChecker.getSymbolOfNode(node, component),
		tsSymbolOf: (symbol) => typeChecker.getTsSymbolOfSymbol(symbol),
		typeOf(node) {
			const symbol = typeChecker.getSymbolOfNode(node, component);
			if (symbol === null) {
				return null;
			}

			return typeChecker.getTypeOfSymbol(symbol);
		}
	};
}
