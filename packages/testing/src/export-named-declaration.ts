import type { ESTree } from "@oxlint/plugins";

/** A bare `ExportNamedDeclaration` node without specifiers: a re-export when `source` is given, otherwise `null` source. */
export function exportNamedDeclaration(source: ESTree.StringLiteral | null = null): ESTree.ExportNamedDeclaration {
	return {
		attributes: [],
		declaration: null,
		exportKind: "value",
		source,
		specifiers: [],
		type: "ExportNamedDeclaration"
	} as unknown as ESTree.ExportNamedDeclaration;
}
