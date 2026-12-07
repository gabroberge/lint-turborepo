import type { ESTree } from "@oxlint/plugins";

/** A bare `ImportDeclaration` node with the given specifiers; `overrides` adds a source or a `type` import kind. */
export function importDeclaration(
	specifiers: ESTree.ImportDeclarationSpecifier[] = [],
	overrides: Partial<ESTree.ImportDeclaration> = {}
): ESTree.ImportDeclaration {
	return { specifiers, type: "ImportDeclaration", ...overrides } as unknown as ESTree.ImportDeclaration;
}
