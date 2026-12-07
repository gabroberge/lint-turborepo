import type { ESTree } from "@oxlint/plugins";

export function importDeclaration(...specifiers: ESTree.ImportDeclarationSpecifier[]): ESTree.ImportDeclaration {
	return { specifiers, type: "ImportDeclaration" } as unknown as ESTree.ImportDeclaration;
}
