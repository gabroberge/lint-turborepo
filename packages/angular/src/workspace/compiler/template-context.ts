import type {
	AST,
	BindingPipe,
	Call,
	SafeCall,
	TmplAstBoundAttribute,
	TmplAstElement,
	TmplAstNode,
	TmplAstTemplate
} from "@angular/compiler";
import type { Symbol as AngularSymbol, BindingSymbol, ClassSymbol, NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";
import type { AppliedDirective } from "./applied-directives";
import { appliedDirectives } from "./applied-directives";
import type { CallSignatures } from "./call-signatures";
import { callSignatures } from "./call-signatures";
import type { ComponentScope } from "./component-scope";
import { componentScope } from "./component-scope";
import { hasWholeTemplate } from "./has-whole-template";
import type { ImportableDirective } from "./importable-directives";
import { importableDirectives } from "./importable-directives";
import { inputAcceptedType } from "./input-accepted-type";
import { isInputOutputOrQuery } from "./is-input-output-or-query";
import { ownSourceFiles } from "./own-source-files";
import { pipePurity } from "./pipe-purity";
import { pipeResultType } from "./pipe-result-type";
import { queriedReference } from "./queried-reference";
import { templateMembers } from "./template-members";
import { variableUseType } from "./variable-use-type";

/** What a component makes of a template: the same template file has one context per component that uses it. */
export interface TemplateContext {
	/**
	 * The type that the input a binding sets accepts, as Angular's
	 * type-checking of the template assigns it: what a signal input or an
	 * input with a `transform` takes. `null` when the binding sets no input
	 * of a directive, sets several, or Angular resolved it to nothing.
	 */
	acceptedTypeOf: (binding: TmplAstBoundAttribute) => ts.Type | null;
	/** The directives and components Angular applies to an element or a template of `nodes`, host directives included. */
	appliedDirectives: (node: TmplAstElement | TmplAstTemplate) => readonly AppliedDirective[];
	/**
	 * The signature Angular's type-checking of the template resolves a call
	 * or a pipe expression to, and the signatures its callee declares. `null`
	 * when it resolves to none, as for a callee typed `any`.
	 */
	callSignaturesOf: (node: BindingPipe | Call | SafeCall) => CallSignatures | null;
	checker: ts.TypeChecker;
	/** The options the project compiles with. */
	compilerOptions: ts.CompilerOptions;
	/** The name of the component class. */
	component: string;
	/** The declaration of the component class, in the program `checker` checks. */
	declaration: ts.ClassDeclaration;
	/**
	 * Whether Angular parsed the whole template of the component: false
	 * without a template, for a template file it could not read, and for a
	 * template with a syntax error.
	 */
	hasWholeTemplate: () => boolean;
	/** Every directive and component of the program that a component can import. */
	importableDirectives: () => readonly ImportableDirective[];
	/** Whether the member of the component class is one of its inputs, which Angular sets and checks the template for. */
	isInput: (member: string) => boolean;
	/**
	 * Whether the member of the component class is one of its inputs,
	 * outputs or queries, which Angular binds or sets from outside its
	 * template.
	 */
	isInputOutputOrQuery: (member: string) => boolean;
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
	 * The name of the template reference that the member of the component
	 * class queries alone: the string its `viewChild()` or
	 * `viewChild.required()` is given as its only argument. `null` for any
	 * other member, a query with options included.
	 */
	queriedReference: (member: string) => string | null;
	/** The compilation scope of the component, or `null` when Angular could not resolve it in full. */
	scope: () => ComponentScope | null;
	/**
	 * The TypeScript files the project writes, in the program `checker`
	 * checks: neither declaration files nor the files Angular adds to
	 * type-check templates.
	 */
	sourceFiles: () => readonly ts.SourceFile[];
	/**
	 * What Angular resolved a node or an expression of `nodes` to: a member,
	 * a template variable, a pipe, the directives of an element or those an
	 * input or an output binds to. `null` when it resolved nothing.
	 */
	symbolOf: (node: AST | TmplAstNode) => AngularSymbol | null;
	/**
	 * The declarations of the members of the component class that its
	 * template and the bindings and listeners of its `host` reference. Unlike
	 * `nodes`, the whole template, inline or in a template file. A write is a
	 * reference too.
	 */
	templateMembers: () => ReadonlySet<ts.Declaration>;
	/** The TypeScript symbol that a symbol of `symbolOf` stands for, or `null` when it stands for none. */
	tsSymbolOf: (symbol: AngularSymbol | BindingSymbol | ClassSymbol) => ts.Symbol | null;
	/**
	 * The type of an expression of `nodes` where the template uses it, or
	 * `null` when Angular gives none. It differs from `typeOf` for a template
	 * variable, which `typeOf` gives the type it was declared with: the
	 * variable of `@if (user(); as current)` is a `User | null` for `typeOf`
	 * and a `User` where the block reads it.
	 */
	typeAtUse: (node: AST) => ts.Type | null;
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

	function typeOf(node: AST | TmplAstNode): ts.Type | null {
		const symbol = typeChecker.getSymbolOfNode(node, component);
		if (symbol === null) {
			return null;
		}

		if (symbol.kind === angularCompiler().ngc.SymbolKind.Pipe) {
			return pipeResultType(program.compiler.getCurrentProgram(), symbol);
		}

		return typeChecker.getTypeOfSymbol(symbol);
	}

	function typeAtUse(node: AST): ts.Type | null {
		const symbol = typeChecker.getSymbolOfNode(node, component);
		const block = typeChecker.getTypeCheckBlock(component);

		if (symbol?.kind === angularCompiler().ngc.SymbolKind.Variable && block !== null) {
			const { end, start } = node.sourceSpan;

			return variableUseType(program.compiler.getCurrentProgram(), block, start, end) ?? typeOf(node);
		}

		return typeOf(node);
	}

	return {
		acceptedTypeOf(binding) {
			const symbol = typeChecker.getSymbolOfNode(binding, component);
			if (symbol?.kind !== angularCompiler().ngc.SymbolKind.Input) {
				return null;
			}

			return inputAcceptedType(program.compiler.getCurrentProgram(), symbol);
		},
		appliedDirectives: (node) => appliedDirectives(program, component, node),
		callSignaturesOf(node) {
			const symbol = typeChecker.getSymbolOfNode(node, component);
			const { SymbolKind } = angularCompiler().ngc;
			if (symbol?.kind !== SymbolKind.Expression && symbol?.kind !== SymbolKind.Pipe) {
				return null;
			}

			return callSignatures(program.compiler.getCurrentProgram(), symbol);
		},
		checker,
		compilerOptions: program.getTsProgram().getCompilerOptions(),
		component: component.name?.text ?? "",
		declaration: component,
		hasWholeTemplate: () => hasWholeTemplate(program, component),
		importableDirectives: () => importableDirectives(program),
		isInput(member) {
			const metadata = typeChecker.getDirectiveMetadata(component);
			if (metadata === null) {
				return false;
			}

			return metadata.inputs.getByClassPropertyName(member) !== null;
		},
		isInputOutputOrQuery: (member) => isInputOutputOrQuery(program, component, member),
		isMember(name) {
			memberNames ??= new Set(
				checker.getPropertiesOfType(checker.getTypeAtLocation(component)).map((member) => member.name)
			);

			return memberNames.has(name);
		},
		isPurePipe: (pipe) => pipePurity(program, component, pipe),
		nodes,
		queriedReference: (member) => queriedReference(checker, component, member),
		scope: () => componentScope(program, component),
		sourceFiles: () => ownSourceFiles(program),
		symbolOf: (node) => typeChecker.getSymbolOfNode(node, component),
		templateMembers: () => templateMembers(program, component),
		tsSymbolOf: (symbol) => typeChecker.getTsSymbolOfSymbol(symbol),
		typeAtUse,
		typeOf
	};
}
