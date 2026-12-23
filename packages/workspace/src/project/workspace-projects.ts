import type ts from "typescript";

import type { WorkspaceFiles } from "../files/workspace-files";
import { dependencySourceFiles } from "./dependency-source-files";
import type { ProjectCompiler } from "./project-compiler";
import type { TsconfigProject } from "./tsconfig-project";
import { tsconfigProject } from "./tsconfig-project";

/** The project of a tsconfig file: the same one each time it is asked for. */
export type WorkspaceProjects<Program> = (tsconfig: string) => TsconfigProject<Program>;

/**
 * The projects of a workspace over `files`, each created when it is first
 * asked for and kept. They share the source files of their dependencies.
 */
export function workspaceProjects<Program, Options extends ts.CompilerOptions>(
	compiler: ProjectCompiler<Program, Options>,
	files: WorkspaceFiles
): WorkspaceProjects<Program> {
	const projects = new Map<string, TsconfigProject<Program>>();
	const dependencies = dependencySourceFiles();

	return (tsconfig) => {
		let project = projects.get(tsconfig);

		if (project === undefined) {
			project = tsconfigProject(compiler, tsconfig, files, dependencies);
			projects.set(tsconfig, project);
		}

		return project;
	};
}
