import type { ESTree } from "@oxlint/plugins";

/** A bare `ExportAllDeclaration` node, `export * from source`, without an exported name. */
export function exportAllDeclaration(source: ESTree.StringLiteral): ESTree.ExportAllDeclaration {
	return {
		attributes: [],
		exported: null,
		exportKind: "value",
		source,
		type: "ExportAllDeclaration"
	} as unknown as ESTree.ExportAllDeclaration;
}
