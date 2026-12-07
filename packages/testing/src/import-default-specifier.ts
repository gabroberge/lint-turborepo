import type { ESTree } from "@oxlint/plugins";

/** A bare `ImportDefaultSpecifier` node with no local binding. */
export function importDefaultSpecifier(): ESTree.ImportDefaultSpecifier {
	return { type: "ImportDefaultSpecifier" } as unknown as ESTree.ImportDefaultSpecifier;
}
