import type { ESTree } from "@oxlint/plugins";

/** A bare `ImportNamespaceSpecifier` node; `overrides` adds its local binding. */
export function importNamespaceSpecifier(
	overrides: Partial<ESTree.ImportNamespaceSpecifier> = {}
): ESTree.ImportNamespaceSpecifier {
	return { type: "ImportNamespaceSpecifier", ...overrides } as unknown as ESTree.ImportNamespaceSpecifier;
}
