import type { SourceFile } from "typescript";

import type { ProgramReader } from "./program-reader";

/**
 * Whether a source file is code of the project the program compiles, as
 * opposed to a declaration file or a file of an installed package.
 */
export function isProjectFile(reader: ProgramReader, sourceFile: SourceFile): boolean {
	return !sourceFile.isDeclarationFile && !reader.program.isSourceFileFromExternalLibrary(sourceFile);
}
