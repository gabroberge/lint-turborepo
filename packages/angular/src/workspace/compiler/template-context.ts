import type { AST, BindingPipe, TmplAstNode } from "@angular/compiler";
import type { Symbol as AngularSymbol, BindingSymbol, ClassSymbol, NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";
import { pipePurity } from "./pipe-purity";
import { pipeResultType } from "./pipe-result-type";

/** What a component makes of a template: the same template file has one context per component that uses it. */
export interface TemplateContext {
	checker: ts.TypeChecker;
	/** The name of the component class. */
	component: string;
	/** Whether the member of the component class is one of its inputs, which Angular sets and checks the template for. */
	isInput: (member: string) => boolean;
	/**
	 * Whether `name` is a member of the component class that the type checker
	 * lists on its instance type: an instance property, method or accessor,
	 * inherited ones included. An ES `#private` member is none, and neither is
	 * what every object has, such as `toString`.
	 */
	isMember: (name: string) => boolean;
	/**
	 * Whether the pipe a pipe expression of `nodes` applies is pure, from the
	 * Angular metadata of the pipe. `null` when Angular resolved the name to
	 * no pipe, or a package does not tell the purity of its pipe.
	 */
	isPurePipe: (pipe: BindingPipe) => boolean | null;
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
	/**
	 * The type Angular gives a node or an expression of `nodes`, or `null`
	 * when it gives none. For a pipe expression, the type of its value.
	 */
	typeOf: (node: AST | TmplAstNode) => ts.Type | null;
}

/** The template context of `component` in `program`, over `nodes`. */
export function templateContext(
	program: NgtscProgram,
	component: ts.ClassDeclaration,
	nodes: readonly TmplAstNode[]
): TemplateContext {
	const typeChecker = program.compiler.getTemplateTypeChecker();
	const checker = program.compiler.getCurrentProgram().getTypeChecker();
	let memberNames: Set<string> | undefined;

	return {
		checker,
		component: component.name?.text ?? "",
		isInput(member) {
			const metadata = typeChecker.getDirectiveMetadata(component);
			if (metadata === null) {
				return false;
			}

			return metadata.inputs.getByClassPropertyName(member) !== null;
		},
		isMember(name) {
			memberNames ??= new Set(
				checker.getPropertiesOfType(checker.getTypeAtLocation(component)).map((member) => member.name)
			);

			return memberNames.has(name);
		},
		isPurePipe: (pipe) => pipePurity(program, component, pipe),
		nodes,
		symbolOf: (node) => typeChecker.getSymbolOfNode(node, component),
		tsSymbolOf: (symbol) => typeChecker.getTsSymbolOfSymbol(symbol),
		typeOf(node) {
			const symbol = typeChecker.getSymbolOfNode(node, component);
			if (symbol === null) {
				return null;
			}

			if (symbol.kind === angularCompiler().ngc.SymbolKind.Pipe) {
				return pipeResultType(program.compiler.getCurrentProgram(), symbol);
			}

			return typeChecker.getTypeOfSymbol(symbol);
		}
	};
}
