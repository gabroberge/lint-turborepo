import type ts from "typescript";

import { projectWorkspace } from "./project-workspace";
import type { TypeScript } from "./typescript/type-script";
import { typescriptCompiler } from "./typescript/typescript-compiler";

export interface TypescriptWorkspace {
	/**
	 * Drop the source files of dependencies that no project the workspace
	 * has now ever read. Nothing else drops them: they outlive the projects.
	 */
	forgetUnusedDependencies: () => void;
	/**
	 * The program of the project that holds `file`, linted with the content
	 * `text`. `null` when no project holds the file. Throws when the tsconfig
	 * file of a project that may hold it cannot be used.
	 */
	program: (file: string, text: string) => ts.Program | null;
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
 * A workspace of plain TypeScript projects, compiled with the TypeScript
 * that `typescript` gives. It is called when a program is first asked for,
 * so a caller that loads TypeScript there loads it only for typed linting.
 */
export function typescriptWorkspace(typescript: () => TypeScript, diskCheckInterval: number): TypescriptWorkspace {
	const workspace = projectWorkspace(typescriptCompiler(typescript), diskCheckInterval);

	return {
		forgetUnusedDependencies: workspace.forgetUnusedDependencies,
		program: (file, text) => workspace.inProject(file, text, (program) => programHolding(program, file)),
		releaseProject: workspace.releaseProject,
		reset: workspace.reset
	};
}

function programHolding(program: ts.Program, file: string): ts.Program | null {
	if (program.getSourceFile(file) === undefined) {
		return null;
	}

	return program;
}
