import type { FileImports } from "../import";

/**
 * The message for a relative import TypeScript could not resolve, which every rule reports, or `undefined`.
 *
 * Like Sheriff, an unresolvable package import is not reported: it may be a Node built-in or a missing dependency.
 */
export function unresolvableImportMessage(imports: FileImports, importCommand: string): string | undefined {
	if (!importCommand.startsWith(".") || !imports.unresolvableImports.has(importCommand)) {
		return undefined;
	}

	return `import ${importCommand} cannot be resolved`;
}
