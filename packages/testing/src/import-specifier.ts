import type { ESTree } from "@oxlint/plugins";

/** A bare named `ImportSpecifier` node importing `name`, a value import unless `importKind` says `type`. */
export function importSpecifier(name: string, importKind: ESTree.ImportOrExportKind = "value"): ESTree.ImportSpecifier {
	return { imported: { name }, importKind, type: "ImportSpecifier" } as unknown as ESTree.ImportSpecifier;
}
