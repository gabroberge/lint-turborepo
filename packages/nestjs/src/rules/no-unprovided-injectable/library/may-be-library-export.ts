import { exportsSymbol } from "@gabroberge/typescript-ast";
import { packageEntrySources } from "@gabroberge/typescript-workspace";
import type { Identifier } from "typescript";

import type { ProgramReader } from "../../../module-metadata";

/**
 * Whether the class `name` declares may be what its package gives other
 * projects to provide: an entry point of the package that holds its file
 * exports it, directly or through re-exports, or the entry points of that
 * package cannot be told. The package is the nearest `package.json` above
 * the file, its entry points those the program holds as source files.
 */
export function mayBeLibraryExport(reader: ProgramReader, name: Identifier): boolean {
	const { checker, program, ts } = reader;
	const entries = packageEntrySources(program, name.getSourceFile().fileName);
	const symbol = checker.getSymbolAtLocation(name);
	if (entries === null || symbol === undefined) {
		return true;
	}

	return entries.some((entry) => exportsSymbol(ts, checker, entry, symbol));
}
