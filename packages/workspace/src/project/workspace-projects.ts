import type ts from "typescript";

import type { WorkspaceFiles } from "../files/workspace-files";
import { dependencySourceFiles } from "./dependency-source-files";
import type { ProjectCompiler } from "./project-compiler";
import type { TsconfigProject } from "./tsconfig-project";
import { tsconfigProject } from "./tsconfig-project";

export interface WorkspaceProjects<Program> {
	/**
	 * Drop the source files of dependencies that no project of the workspace
	 * read. Releasing a project never does this.
	 */
	forgetUnusedDependencies: () => void;
	/**
	 * The projects of the tsconfig files a lint asks for, in the same order:
	 * for each, the same project every time, as long as it stays in the
	 * workspace. Each call also releases the projects it does not ask for
	 * whose tsconfig file no longer exists.
	 */
	linted: (tsconfigs: readonly string[]) => TsconfigProject<Program>[];
	/**
	 * Release the project of `tsconfig`, when the workspace has one: it is
	 * created again the next time it is asked for. The source files of its
	 * dependencies stay.
	 */
	release: (tsconfig: string) => void;
	/** Release every project of the workspace. The source files of their dependencies stay. */
	releaseAll: () => void;
}

/**
 * The projects of a workspace over `files`, each created when it is first
 * asked for and kept until it is released. They share the source files of
 * their dependencies, which belong to the workspace and outlive them.
 */
export function workspaceProjects<Program, Options extends ts.CompilerOptions>(
	compiler: ProjectCompiler<Program, Options>,
	files: WorkspaceFiles
): WorkspaceProjects<Program> {
	const projects = new Map<string, TsconfigProject<Program>>();
	const dependencies = dependencySourceFiles();

	function project(tsconfig: string): TsconfigProject<Program> {
		let known = projects.get(tsconfig);

		if (known === undefined) {
			known = tsconfigProject(compiler, tsconfig, files, dependencies);
			projects.set(tsconfig, known);
		}

		return known;
	}

	function release(tsconfig: string): void {
		projects.get(tsconfig)?.release();
		projects.delete(tsconfig);
	}

	return {
		forgetUnusedDependencies: () => {
			dependencies.forgetUnused();
		},
		linted(tsconfigs) {
			const linted = tsconfigs.map((tsconfig) => project(tsconfig));

			for (const tsconfig of projects.keys()) {
				if (!tsconfigs.includes(tsconfig) && !files.exists(tsconfig)) {
					release(tsconfig);
				}
			}

			return linted;
		},
		release,
		releaseAll() {
			for (const tsconfig of projects.keys()) {
				release(tsconfig);
			}
		}
	};
}
