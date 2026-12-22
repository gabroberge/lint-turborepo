import type { CompilerOptions, NgtscProgram } from "@angular/compiler-cli";
import type { ProjectCompiler } from "@gabroberge/typescript-workspace";

import { angularCompiler } from "./compiler/angular-compiler";
import { projectConfiguration } from "./compiler/project-configuration";
import { typeCheckedProgram } from "./compiler/type-checked-program";

/**
 * How the workspace compiles a project: with Angular's compiler and the
 * TypeScript it is loaded with, neither of which loads before a program is
 * asked for.
 */
export const angularProjectCompiler: ProjectCompiler<NgtscProgram, CompilerOptions> = {
	createProgram: typeCheckedProgram,
	readConfiguration: projectConfiguration,
	typescript: () => angularCompiler().ts
};
