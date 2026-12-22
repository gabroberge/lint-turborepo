import type ts from "typescript";

import { projectWorkspace } from "./project-workspace";
import type { TypeScript } from "./typescript/type-script";
import { typescriptCompiler } from "./typescript/typescript-compiler";

export interface TypescriptWorkspace {
	/**
	 * The program of the project that holds `file`, linted with the content
	 * `text`. `null` when no project holds the file. Throws when the tsconfig
	 * file of a project that may hold it cannot be used.
	 */
	program: (file: string, text: string) => ts.Program | null;
}

/**
 * A workspace of plain TypeScript projects, compiled with the TypeScript
 * that `typescript` gives. It is called when a program is first asked for,
 * so a caller that loads TypeScript there loads it only for typed linting.
 */
export function typescriptWorkspace(typescript: () => TypeScript, diskCheckInterval: number): TypescriptWorkspace {
	const workspace = projectWorkspace(typescriptCompiler(typescript), diskCheckInterval);

	return {
		program: (file, text) => workspace.inProject(file, text, (program) => programHolding(program, file))
	};
}

function programHolding(program: ts.Program, file: string): ts.Program | null {
	if (program.getSourceFile(file) === undefined) {
		return null;
	}

	return program;
}
