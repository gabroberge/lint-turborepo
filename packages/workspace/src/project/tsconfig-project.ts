import type ts from "typescript";

import type { WorkspaceFiles } from "../files/workspace-files";
import { configFiles } from "./config-files";
import type { ConfiguredProject } from "./configured-project";
import { configuredProject } from "./configured-project";
import type { DependencySourceFiles } from "./dependency-source-files";
import type { ProjectCompiler } from "./project-compiler";
import { stampedReads } from "./stamped-reads";

/**
 * The project of a tsconfig file, read again whenever that file or a file
 * it extends changes: its compiler options decide how every file compiles,
 * so the project then starts over. `lists`, `program` and `reloadRoots` throw
 * while the tsconfig file cannot be used.
 */
export type TsconfigProject<Program> = ConfiguredProject<Program>;

/** The project of `tsconfig` over the files and the dependencies of the workspace, configured on first use. */
export function tsconfigProject<Program, Options extends ts.CompilerOptions>(
	compiler: ProjectCompiler<Program, Options>,
	tsconfig: string,
	files: WorkspaceFiles,
	dependencies: DependencySourceFiles
): TsconfigProject<Program> {
	const configReads = stampedReads<true>((file) => files.stamp(file));
	let configured: ConfiguredProject<Program> | undefined;

	function release(): void {
		configured?.release();
		configured = undefined;
	}

	function upToDate(): ConfiguredProject<Program> {
		if (configReads.forgetChanged().size > 0) {
			release();
		}

		if (configured === undefined) {
			configured = configuredProject(compiler, tsconfig, files, dependencies);

			for (const file of configFiles(compiler.typescript(), tsconfig)) {
				configReads.set(file, true);
			}
		}

		return configured;
	}

	return {
		lists: (file) => upToDate().lists(file),
		program: () => upToDate().program(),
		release,
		reloadRoots: () => upToDate().reloadRoots()
	};
}
