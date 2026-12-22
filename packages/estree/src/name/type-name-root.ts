import type { ESTree } from "@oxlint/plugins";

/**
 * The identifier a type name starts with: `A` in `A`, and `a` in `a.B.C`.
 * It is the part scopes bind, so the one to resolve. `null` for `this`.
 */
export function typeNameRoot(typeName: ESTree.TSTypeName): ESTree.IdentifierReference | null {
	let current = typeName;
	while (current.type === "TSQualifiedName") {
		current = current.left;
	}

	if (current.type !== "Identifier") {
		return null;
	}

	return current;
}
