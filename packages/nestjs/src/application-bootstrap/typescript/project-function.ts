import { declaredFunction } from "@gabroberge/typescript-ast";
import type { ArrowFunction, FunctionDeclaration, FunctionExpression, Node } from "typescript";

import type { ProgramReader } from "../../module-metadata";
import { isProjectFile } from "../../module-metadata";

/**
 * The function a name refers to when a file of the project holds its body,
 * imports, re-exports and barrels followed. `null` for a function of a
 * declaration file or of an installed package, an overloaded function, a
 * method, and anything that is not one function.
 */
export function projectFunction(
	reader: ProgramReader,
	name: Node
): ArrowFunction | FunctionDeclaration | FunctionExpression | null {
	const fn = declaredFunction(reader.ts, reader.checker, name);
	if (fn === null || !isProjectFile(reader, fn.getSourceFile())) {
		return null;
	}

	return fn;
}
