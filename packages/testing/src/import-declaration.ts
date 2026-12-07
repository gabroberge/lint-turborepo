import type { ESTree } from "@oxlint/plugins";

/** A bare `ImportDeclaration` node with the given specifiers and no source. */
export function importDeclaration(specifiers: ESTree.ImportDeclarationSpecifier[] = []): ESTree.ImportDeclaration {
	return { specifiers, type: "ImportDeclaration" } as unknown as ESTree.ImportDeclaration;
}
