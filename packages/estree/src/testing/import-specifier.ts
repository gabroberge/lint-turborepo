import type { ESTree } from "@oxlint/plugins";

export function importSpecifier(name: string, importKind: ESTree.ImportOrExportKind = "value"): ESTree.ImportSpecifier {
	return { imported: { name }, importKind, type: "ImportSpecifier" } as unknown as ESTree.ImportSpecifier;
}
