import type ts from "typescript";

import type { ProjectCompiler } from "../project/project-compiler";
import type { TypeScript } from "./type-script";
import { typescriptConfiguration } from "./typescript-configuration";

/**
 * The compiler of plain TypeScript projects: `ts.createProgram`, which
 * reuses the previous program of a project. `typescript` gives the
 * TypeScript to compile with, and is not called before a program is asked
 * for.
 */
export function typescriptCompiler(typescript: () => TypeScript): ProjectCompiler<ts.Program> {
	return {
		createProgram: (configuration, host, previous) =>
			typescript().createProgram(configuration.rootNames, configuration.options, host, previous),
		readConfiguration: (tsconfig) => typescriptConfiguration(typescript(), tsconfig),
		typescript
	};
}
