import { hasModifier, inheritsMember, isStatic } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import type { TemplateContext } from "../workspace";
import { typescript } from "../workspace";
import type { ComponentMember } from "./component-member";

type MemberDeclaration =
	| ts.GetAccessorDeclaration
	| ts.MethodDeclaration
	| ts.ParameterPropertyDeclaration
	| ts.PropertyDeclaration
	| ts.SetAccessorDeclaration;

/**
 * The instance members of the component class that only what names them
 * can reach: its fields, methods, accessors and parameter properties, by
 * name in the order the class writes them. Left out are the members that
 * Angular or a base type reaches without naming them in the class, its
 * template or its host bindings: a `static` or decorated member, one
 * marked `override` or whose name a type the class extends or implements
 * declares, and an input, output or query. So are ES `#private` members
 * and members with a computed name.
 */
export function componentMembers(context: TemplateContext): ComponentMember[] {
	const byName = new Map<string, MemberDeclaration[]>();

	for (const declaration of memberDeclarations(context.declaration)) {
		const { name } = declaration;
		if (!isLiteralName(name)) {
			continue;
		}

		byName.set(name.text, [...(byName.get(name.text) ?? []), declaration]);
	}

	return [...byName].flatMap(([name, declarations]) => {
		const [first] = declarations;
		if (first === undefined || !isLiteralName(first.name) || !isPlainMember(context, name, declarations)) {
			return [];
		}

		return [{ accessibility: accessibilityOf(first), declarations, name, nameNode: first.name }];
	});
}

function accessibilityOf(declaration: MemberDeclaration): ComponentMember["accessibility"] {
	const ts = typescript();

	if (hasModifier(ts, declaration, ts.SyntaxKind.PrivateKeyword)) {
		return "private";
	}

	if (hasModifier(ts, declaration, ts.SyntaxKind.ProtectedKeyword)) {
		return "protected";
	}

	return "public";
}

function isLiteralName(name: ts.Node): name is ts.Identifier | ts.StringLiteral {
	const ts = typescript();

	return ts.isIdentifier(name) || ts.isStringLiteral(name);
}

/** Whether no declaration of the name is reached by Angular or by a base type without being named. */
function isPlainMember(context: TemplateContext, name: string, declarations: readonly MemberDeclaration[]): boolean {
	const ts = typescript();
	const reachedWithoutName = declarations.some(
		(declaration) =>
			isStatic(ts, declaration) ||
			(ts.getDecorators(declaration) ?? []).length > 0 ||
			hasModifier(ts, declaration, ts.SyntaxKind.OverrideKeyword)
	);

	return (
		!reachedWithoutName &&
		!context.isInputOutputOrQuery(name) &&
		!inheritsMember(ts, context.checker, context.declaration, name)
	);
}

/** The fields, methods, accessors and parameter properties of the class. */
function memberDeclarations(declaration: ts.ClassDeclaration): MemberDeclaration[] {
	const ts = typescript();

	return declaration.members.flatMap((member): MemberDeclaration[] => {
		if (ts.isConstructorDeclaration(member)) {
			return member.parameters.filter((parameter) => ts.isParameterPropertyDeclaration(parameter, member));
		}

		if (
			ts.isPropertyDeclaration(member) ||
			ts.isMethodDeclaration(member) ||
			ts.isGetAccessorDeclaration(member) ||
			ts.isSetAccessorDeclaration(member)
		) {
			return [member];
		}

		return [];
	});
}
