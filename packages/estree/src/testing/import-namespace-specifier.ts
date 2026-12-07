import type { ESTree } from "@oxlint/plugins";

export function importNamespaceSpecifier(): ESTree.ImportNamespaceSpecifier {
	return { type: "ImportNamespaceSpecifier" } as unknown as ESTree.ImportNamespaceSpecifier;
}
