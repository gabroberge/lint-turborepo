import type ts from "typescript";

import { workspaceFiles } from "./files/workspace-files";
import { candidateConfigs } from "./project/candidate-configs";
import { candidateResult } from "./project/candidate-result";
import { listingFirst } from "./project/listing-first";
import type { ProjectCompiler } from "./project/project-compiler";
import { workspaceProjects } from "./project/workspace-projects";

export interface ProjectWorkspace<Program> {
	/**
	 * Drop the source files of dependencies that no project the workspace
	 * has now ever read. Nothing else drops them: they outlive the projects.
	 */
	forgetUnusedDependencies: () => void;
	/**
	 * What `read` gives for a program that holds `file`, linted with the
	 * content `text`. The projects tried are the one of the nearest
	 * `tsconfig.json` above the file, then those it references, starting
	 * with the first whose tsconfig file lists the file. `read` gives `null`
	 * for a program that does not hold the file. `null` when no project
	 * holds it.
	 */
	inProject: <Result>(file: string, text: string, read: (program: Program) => Result | null) => Result | null;
	/**
	 * Drop the project of the tsconfig file `tsconfig`, with its program,
	 * when the workspace has one. The source files of its dependencies stay,
	 * and the project is compiled again if a file needs it later.
	 */
	releaseProject: (tsconfig: string) => void;
	/**
	 * Drop every project, with its program, and every unsaved buffer: the
	 * next lint compiles its project from the files on disk. The source files
	 * of dependencies stay.
	 */
	reset: () => void;
}

/**
 * A workspace of projects, each compiled by `compiler` once and kept until
 * its tsconfig file no longer exists or it is released. The unsaved buffers
 * belong to the workspace, not to a project: only `reset` and what a lint
 * says of a file drop them. A file read from
 * disk is trusted for `diskCheckInterval` milliseconds before its
 * modification time is read again.
 */
export function projectWorkspace<Program, Options extends ts.CompilerOptions>(
	compiler: ProjectCompiler<Program, Options>,
	diskCheckInterval: number
): ProjectWorkspace<Program> {
	const files = workspaceFiles(diskCheckInterval);
	const projects = workspaceProjects(compiler, files);

	return {
		forgetUnusedDependencies: projects.forgetUnusedDependencies,
		inProject(file, text, read) {
			files.lint(file, text);

			const candidates = listingFirst(projects.linted(candidateConfigs(compiler.typescript, file)), file);

			// A file no project holds may have been created since the projects were read.
			return candidateResult(candidates, false, read) ?? candidateResult(candidates, true, read);
		},
		releaseProject: projects.release,
		reset() {
			projects.releaseAll();
			files.reset();
		}
	};
}
