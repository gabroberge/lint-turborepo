import type { ESTree } from "@oxlint/plugins";

/**
 * The class name of `new Logger()` or `new nest.Logger()`. The namespace is
 * not resolved to its import. Computed access and deeper chains such as
 * `a.b.Logger` have no name.
 */
export function instantiatedClassName(callee: ESTree.Expression): string | null {
	if (callee.type === "Identifier") {
		return callee.name;
	}

	if (callee.type !== "MemberExpression" || callee.computed) {
		return null;
	}

	if (callee.object.type !== "Identifier" || callee.property.type !== "Identifier") {
		return null;
	}

	return callee.property.name;
}
