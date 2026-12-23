import { lines, typedSource } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";
import type { SourceFile } from "typescript";
import ts from "typescript";

import type { ProgramReader } from "../../module-metadata";

interface TypedFile {
	reader: ProgramReader;
	sourceFile: SourceFile;
}

const FILE = fileURLToPath(new URL("typed-file-source.ts", import.meta.url));

/**
 * A program over the lines of `code`, read as a file of this package so
 * that its imports of packages resolve as the package's do, with a reader of
 * the program and the file that holds the code. No type of Node or of the
 * DOM is declared, so `process` is a name nothing declares.
 */
export function typedFile(...code: string[]): TypedFile {
	const source = typedSource(lines(...code), FILE, { lib: ["lib.es2023.d.ts"], types: [] });
	const sourceFile = source.program.getSourceFile(FILE);
	if (sourceFile === undefined) {
		throw new Error("typedFile: the code is not in the program");
	}

	return { reader: { checker: source.checker, program: source.program, ts }, sourceFile };
}
