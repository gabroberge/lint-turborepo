import type ts from "typescript";

import type { TypeScript } from "../typescript/type-script";
import type { ProjectConfiguration } from "./project-configuration";
import type { ProjectCompilerHost } from "./project-host";

/**
 * How the projects of a workspace are compiled: what reads a tsconfig file,
 * and what makes a program of it. A workspace calls none of its members
 * before a program is asked for.
 */
export interface ProjectCompiler<Program, Options extends ts.CompilerOptions = ts.CompilerOptions> {
	/**
	 * The program of a project, read through `host`. Given the `previous`
	 * program of the project, it reuses what did not change since.
	 */
	createProgram: (
		configuration: ProjectConfiguration<Options>,
		host: ProjectCompilerHost,
		previous: Program | undefined
	) => Program;
	/** The configuration of the project of `tsconfig`. Throws when the tsconfig file cannot be used. */
	readConfiguration: (tsconfig: string) => ProjectConfiguration<Options>;
	/** The TypeScript the programs are made with: the workspace reads tsconfig files and parses source files with it. */
	typescript: () => TypeScript;
}
