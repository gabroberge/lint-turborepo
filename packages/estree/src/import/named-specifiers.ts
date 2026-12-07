import type { ESTree } from "@oxlint/plugins";

/** The `{ … }` specifiers of an import, without the default or namespace. */
export function namedSpecifiers(node: ESTree.ImportDeclaration): ESTree.ImportSpecifier[] {
	return node.specifiers.filter(
		(specifier): specifier is ESTree.ImportSpecifier => specifier.type === "ImportSpecifier"
	);
}
