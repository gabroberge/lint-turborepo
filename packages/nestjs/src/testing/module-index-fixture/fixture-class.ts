import { classDeclarations } from "@gabroberge/typescript-ast";
import type { ClassDeclaration } from "typescript";

import type { ProgramReader } from "../../module-metadata";
import { fixtureFile } from "./fixture-file";

/** The class `name` that the file at `path` of the `module-index` fixture project declares. Throws when there is none. */
export function fixtureClass(reader: ProgramReader, path: string, name: string): ClassDeclaration {
	const sourceFile = reader.program.getSourceFile(fixtureFile(path));
	if (sourceFile === undefined) {
		throw new Error(`fixtureClass: ${path} is not in the program`);
	}

	const declaration = classDeclarations(reader.ts, sourceFile).find((candidate) => candidate.name?.text === name);
	if (declaration === undefined) {
		throw new Error(`fixtureClass: ${path} declares no class ${name}`);
	}

	return declaration;
}
