import type ts from "typescript";

import { workspaceFiles } from "./files/workspace-files";
import { candidateConfigs } from "./project/candidate-configs";
import { candidateResult } from "./project/candidate-result";
import type { ProjectCompiler } from "./project/project-compiler";
import { workspaceProjects } from "./project/workspace-projects";

export interface ProjectWorkspace<Program> {
	/**
	 * What `read` gives for a program that holds `file`, linted with the
	 * content `text`. The projects tried are the one of the nearest
	 * `tsconfig.json` above the file, then those it references, and `read`
	 * gives `null` for a program that does not hold the file. `null` when no
	 * project holds it.
	 */
	inProject: <Result>(file: string, text: string, read: (program: Program) => Result | null) => Result | null;
}

/**
 * A workspace of projects, each compiled by `compiler` once and kept for the
 * life of the workspace. A file read from disk is trusted for
 * `diskCheckInterval` milliseconds before its modification time is read
 * again.
 */
export function projectWorkspace<Program, Options extends ts.CompilerOptions>(
	compiler: ProjectCompiler<Program, Options>,
	diskCheckInterval: number
): ProjectWorkspace<Program> {
	const files = workspaceFiles(diskCheckInterval);
	const projects = workspaceProjects(compiler, files);

	return {
		inProject(file, text, read) {
			files.lint(file, text);

			const candidates = candidateConfigs(compiler.typescript, file).map((tsconfig) => projects(tsconfig));

			// A file no project holds may have been created since the projects were read.
			return candidateResult(candidates, false, read) ?? candidateResult(candidates, true, read);
		}
	};
}
