import type { FileImports } from "./file-imports";

/** The import text that resolved to `importedPath`, the last one when several did. */
export function rawImport(imports: FileImports, importedPath: string): string {
	return imports.rawImportByPath.get(importedPath) ?? importedPath;
}
