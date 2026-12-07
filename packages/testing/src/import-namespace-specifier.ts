import type { ESTree } from "@oxlint/plugins";

/** A bare `ImportNamespaceSpecifier` node with no local binding. */
export function importNamespaceSpecifier(): ESTree.ImportNamespaceSpecifier {
	return { type: "ImportNamespaceSpecifier" } as unknown as ESTree.ImportNamespaceSpecifier;
}
