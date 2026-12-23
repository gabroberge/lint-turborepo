import type ts from "typescript";

import type { WorkspaceFiles } from "../files/workspace-files";
import type { DependencySourceFiles } from "./dependency-source-files";
import type { ProjectCompiler } from "./project-compiler";
import { projectHost } from "./project-host";
import { sameNames } from "./same-names";

export interface ConfiguredProject<Program> {
	/**
	 * Whether the tsconfig file lists `file` among its own files, as of its
	 * last read. Answered without a program, so a file the project only
	 * reaches through an import is not listed.
	 */
	lists: (file: string) => boolean;
	/**
	 * The compiler's program for the project, up to date with the files of
	 * the workspace. `null` for a tsconfig file without files of its own, such
	 * as one that only references other projects.
	 */
	program: () => Program | null;
	/**
	 * Say that the project is no longer in use: the dependencies only it
	 * read are then unused, and stay in the workspace. The project is compiled
	 * from the start if it is used again.
	 */
	release: () => void;
	/**
	 * Read the tsconfig file's list of files again: a file created since the
	 * last read is not part of the project yet. Gives whether the list changed.
	 */
	reloadRoots: () => boolean;
}

/**
 * The project of a tsconfig file, with the compiler options the file has
 * now. Its program is built on first use, then rebuilt from the previous one
 * on a change. It reads its dependencies from `dependencies`. Throws when
 * the tsconfig file cannot be used.
 */
export function configuredProject<Program, Options extends ts.CompilerOptions>(
	compiler: ProjectCompiler<Program, Options>,
	tsconfig: string,
	files: WorkspaceFiles,
	dependencies: DependencySourceFiles
): ConfiguredProject<Program> {
	let configuration = compiler.readConfiguration(tsconfig);
	const host = projectHost(compiler.typescript(), configuration.options, files, dependencies);
	let listed = new Set(configuration.rootNames);
	let current: Program | undefined;
	let rootsChanged = false;

	return {
		lists: (file) => listed.has(file),
		program() {
			if (configuration.rootNames.length === 0) {
				return null;
			}

			const filesChanged = host.forgetChangedFiles();

			if (current === undefined || filesChanged || rootsChanged) {
				current = compiler.createProgram(configuration, host.compilerHost, current);
				rootsChanged = false;
			}

			return current;
		},
		release() {
			host.release();
		},
		reloadRoots() {
			const reloaded = compiler.readConfiguration(tsconfig);
			if (sameNames(reloaded.rootNames, configuration.rootNames)) {
				return false;
			}

			configuration = { options: configuration.options, rootNames: reloaded.rootNames };
			listed = new Set(reloaded.rootNames);
			rootsChanged = true;

			return true;
		}
	};
}
