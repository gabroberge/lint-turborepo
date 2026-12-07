import type { ESTree } from "@oxlint/plugins";

/**
 * The name `B` of an expression `B` or `ns.B`: an identifier's name, or the
 * property name of a non-computed member whose object is an identifier.
 * Deeper chains (`a.b.C`), computed access (`ns["B"]`), private names and any
 * other expression give `null`. Wrappers are not stripped. Unlike
 * `staticMemberName`, it accepts a bare identifier and rejects computed
 * access and any object other than an identifier.
 */
export function namespacedIdentifierName(expression: ESTree.Expression): string | null {
	if (expression.type === "Identifier") {
		return expression.name;
	}

	if (expression.type !== "MemberExpression" || expression.computed) {
		return null;
	}

	if (expression.object.type !== "Identifier" || expression.property.type !== "Identifier") {
		return null;
	}

	return expression.property.name;
}
