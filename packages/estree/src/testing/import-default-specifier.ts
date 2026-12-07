import type { ESTree } from "@oxlint/plugins";

export function importDefaultSpecifier(): ESTree.ImportDefaultSpecifier {
	return { type: "ImportDefaultSpecifier" } as unknown as ESTree.ImportDefaultSpecifier;
}
