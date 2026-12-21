import type { ESTree } from "@oxlint/plugins";

import { nonComputedMemberName } from "./non-computed-member-name";

/**
 * The text of an expression `a` or `a.b`, as written: an identifier's name,
 * or `object.property` for a non-computed member whose object is an
 * identifier. Deeper chains (`a.b.c`), computed access (`a["b"]`), private
 * names and any other expression give `null`. Unlike
 * `namespacedIdentifierName`, which keeps only `b`, it keeps the object.
 */
export function dottedName(expression: ESTree.Expression): string | null {
	if (expression.type === "Identifier") {
		return expression.name;
	}

	if (expression.type !== "MemberExpression" || expression.object.type !== "Identifier") {
		return null;
	}

	const property = nonComputedMemberName(expression);
	if (property === null) {
		return null;
	}

	return `${expression.object.name}.${property}`;
}
