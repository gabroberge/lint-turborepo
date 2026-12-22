import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

/**
 * The TypeScript files the project writes, in the program that types its
 * templates: neither declaration files nor the files Angular adds to
 * type-check templates.
 */
export function ownSourceFiles(program: NgtscProgram): ts.SourceFile[] {
	const { ngc } = angularCompiler();

	return program.compiler
		.getCurrentProgram()
		.getSourceFiles()
		.filter((sourceFile) => !sourceFile.isDeclarationFile && !ngc.isShim(sourceFile));
}
