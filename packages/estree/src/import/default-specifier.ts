import type { ESTree } from "@oxlint/plugins";

/** The default specifier of an import, or null. */
export function defaultSpecifier(node: ESTree.ImportDeclaration): ESTree.ImportDefaultSpecifier | null {
	return (
		node.specifiers.find(
			(specifier): specifier is ESTree.ImportDefaultSpecifier => specifier.type === "ImportDefaultSpecifier"
		) ?? null
	);
}
