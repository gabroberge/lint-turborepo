import type ts from "typescript";

/** What a tsconfig file makes of a project: the options it compiles with, and the files it lists. */
export interface ProjectConfiguration<Options extends ts.CompilerOptions = ts.CompilerOptions> {
	options: Options;
	rootNames: string[];
}
