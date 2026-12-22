import { importedValue } from "@gabroberge/typescript-ast";
import type { ImportDeclaration, Node } from "typescript";

import type { TokenIdentity } from "../model/token-identity";
import { isProjectFile } from "./is-project-file";
import type { ProgramReader } from "./program-reader";

/**
 * The identity of a name bound to something declared outside the project:
 * the package it is imported from and the name the package exports it under,
 * as the ESTree reader identifies it. Unknown when the file does not import
 * it straight from that package, since the specifier of a file of the
 * project names it for that file only.
 */
export function importToken(reader: ProgramReader, name: Node): TokenIdentity {
	const imported = importedValue(reader.ts, reader.checker, name);
	if (imported === null || imported.source.startsWith(".") || !isExternalModule(reader, imported.declaration)) {
		return { kind: "unknown" };
	}

	return { kind: "import", name: imported.name, source: imported.source };
}

function isExternalModule(reader: ProgramReader, declaration: ImportDeclaration): boolean {
	const modules = reader.checker.getSymbolAtLocation(declaration.moduleSpecifier)?.declarations ?? [];

	return modules.length > 0 && modules.every((module) => !isProjectFile(reader, module.getSourceFile()));
}
