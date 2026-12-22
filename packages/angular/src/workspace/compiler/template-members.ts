import type { AST, TmplAstNode } from "@angular/compiler";
import { CombinedRecursiveAstVisitor, PropertyRead, SafePropertyRead } from "@angular/compiler";
import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { visitTemplate } from "../visit-template";
import { angularCompiler } from "./angular-compiler";

class PropertyReads extends CombinedRecursiveAstVisitor {
	public readonly reads: (PropertyRead | SafePropertyRead)[] = [];

	public override visit(node: AST | TmplAstNode): void {
		if (node instanceof PropertyRead || node instanceof SafePropertyRead) {
			this.reads.push(node);
		}

		super.visit(node);
	}
}

/**
 * The declarations of the members of the component class that its template
 * and the bindings and listeners of its `host` reference, by what Angular
 * resolves each name to: its whole template, inline or in a template file.
 * A write, as in `(click)="open = true"`, is a reference. A template variable
 * or a `#ref` named like a member is not the member.
 */
export function templateMembers(program: NgtscProgram, component: ts.ClassDeclaration): Set<ts.Declaration> {
	const typeChecker = program.compiler.getTemplateTypeChecker();
	const nodes: TmplAstNode[] = [...(typeChecker.getTemplate(component) ?? [])];
	const host = typeChecker.getHostElement(component);

	if (host !== null) {
		nodes.push(...host.bindings, ...host.listeners);
	}

	const collector = new PropertyReads();

	visitTemplate(collector, nodes);

	const members = new Set<ts.Declaration>();

	for (const read of collector.reads) {
		const symbol = typeChecker.getSymbolOfNode(read, component);
		const declarations = (symbol && typeChecker.getTsSymbolOfSymbol(symbol)?.declarations) ?? [];

		for (const declaration of declarations) {
			if (isMemberOf(declaration, component)) {
				members.add(declaration);
			}
		}
	}

	return members;
}

/** Whether the declaration is a member of the class: one of its elements, or a parameter property of its constructor. */
function isMemberOf(declaration: ts.Declaration, component: ts.ClassDeclaration): boolean {
	const { ts } = angularCompiler();

	if (ts.isParameter(declaration)) {
		return declaration.parent.parent === component;
	}

	return declaration.parent === component;
}
