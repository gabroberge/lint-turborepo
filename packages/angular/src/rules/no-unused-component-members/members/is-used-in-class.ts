import type ts from "typescript";

import type { ComponentMember } from "../../../component-members";
import { typescript } from "../../../workspace";

/**
 * Whether the class writes the member's name anywhere but in the member's
 * own declarations: an identifier, as in `this.total` or `const { total } =
 * this`, or the string key of an element access, as in `this["total"]`. A
 * name is a use whatever it resolves to, so a local variable named like the
 * member counts too, and a write counts as a use.
 */
export function isUsedInClass(declaration: ts.ClassDeclaration, member: ComponentMember): boolean {
	const ts = typescript();

	const visit = (node: ts.Node): boolean => {
		if (member.declarations.some((own) => own === node)) {
			return false;
		}

		if (ts.isIdentifier(node) && node.text === member.name) {
			return true;
		}

		if (
			ts.isElementAccessExpression(node) &&
			ts.isStringLiteralLike(node.argumentExpression) &&
			node.argumentExpression.text === member.name
		) {
			return true;
		}

		return ts.forEachChild(node, visit) ?? false;
	};

	return ts.forEachChild(declaration, visit) ?? false;
}
