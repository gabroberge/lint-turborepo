import type { TypeScriptProject } from "../resolution";
import type { TypeScript } from "../typescript";
import { hasIgnoredExtension } from "./has-ignored-extension";
import { resolveImport } from "./resolve-import";

/** The imports of one file, resolved the way Sheriff resolves them. */
export interface FileImports {
	/** The resolved path of each project import, once per import statement, in source order. */
	importedPaths: string[];
	/**
	 * The import text for each resolved path. When several imports resolve to the same file, Sheriff keeps the last
	 * one, so only that import is reported.
	 */
	rawImportByPath: Map<string, string>;
	/** Imports TypeScript could not resolve, such as a file that does not exist or a path still being typed. */
	unresolvableImports: Set<string>;
}

/** Resolve every import of `content`, written in `file`, except those with an ignored extension. */
export function fileImports(
	ts: TypeScript,
	file: string,
	content: string,
	project: TypeScriptProject,
	ignoredExtensions: readonly string[]
): FileImports {
	const imports: FileImports = { importedPaths: [], rawImportByPath: new Map(), unresolvableImports: new Set() };

	for (const { fileName } of ts.preProcessFile(content).importedFiles) {
		if (hasIgnoredExtension(fileName, ignoredExtensions)) {
			continue;
		}

		const resolution = resolveImport(file, fileName, project);
		if (resolution.kind === "unresolvable") {
			imports.unresolvableImports.add(fileName);
		}

		if (resolution.kind === "project") {
			imports.importedPaths.push(resolution.path);
			imports.rawImportByPath.set(resolution.path, fileName);
		}
	}

	return imports;
}
