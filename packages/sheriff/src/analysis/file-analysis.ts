import type { FileImports } from "../import";
import { fileImports } from "../import";
import type { ModuleInfo } from "../module";
import { projectModules } from "../module";
import { loadedTypescript } from "../typescript";
import { lazy } from "./lazy";
import type { ProjectContext } from "./project-context";
import { projectContext } from "./project-context";

/**
 * What the Sheriff rules read about one linted file. Each step is computed on first use, and throws the error Sheriff
 * would throw at the same point.
 */
export interface FileAnalysis {
	readonly content: string;
	context(): ProjectContext;
	readonly file: string;
	imports(): FileImports;
	/** The modules of the project the file and its imports can belong to. */
	modules(): readonly ModuleInfo[];
}

export function createFileAnalysis(file: string, content: string): FileAnalysis {
	const context = lazy(() => projectContext(loadedTypescript(), file));

	const imports = lazy(() => {
		const { configuration, project } = context();

		return fileImports(loadedTypescript(), file, content, project, configuration.ignoreFileExtensions);
	});

	const modules = lazy(() => {
		const { configuration, project } = context();

		return projectModules(project.rootDirectory, configuration, [file, ...new Set(imports().importedPaths)]);
	});

	return { content, context, file, imports, modules };
}
