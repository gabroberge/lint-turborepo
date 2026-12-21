import type { ESTree } from "@oxlint/plugins";

/**
 * The class member a definition declares or a member access reads, as
 * written: `value`, or `#value` for a private name, so the two stay apart.
 * A computed key, even a static one, and a literal key have none.
 */
export function classMemberName(
	node: ESTree.MemberExpression | ESTree.MethodDefinition | ESTree.PropertyDefinition
): string | null {
	if (node.computed) {
		return null;
	}

	const name = writtenName(node);
	if (name.type === "PrivateIdentifier") {
		return `#${name.name}`;
	}

	if (name.type === "Identifier") {
		return name.name;
	}

	return null;
}

function writtenName(node: ESTree.MemberExpression | ESTree.MethodDefinition | ESTree.PropertyDefinition): ESTree.Node {
	if (node.type === "MemberExpression") {
		return node.property;
	}

	return node.key;
}
