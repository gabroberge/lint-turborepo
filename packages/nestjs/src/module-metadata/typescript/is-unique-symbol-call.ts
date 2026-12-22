import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { Expression } from "typescript";

import type { ProgramReader } from "./program-reader";

/**
 * Whether `expression` is a call of the global `Symbol`, which creates a
 * value equal to no other. `Symbol.for(…)` is not one: two calls with the
 * same key return the same symbol.
 */
export function isUniqueSymbolCall(reader: ProgramReader, expression: Expression): boolean {
	const { checker, program, ts } = reader;
	const node = unwrapExpression(ts, expression);
	if (!ts.isCallExpression(node) || !ts.isIdentifier(node.expression) || node.expression.text !== "Symbol") {
		return false;
	}

	const declarations = checker.getSymbolAtLocation(node.expression)?.declarations ?? [];

	return (
		declarations.length > 0 &&
		declarations.every((declaration) => program.isSourceFileDefaultLibrary(declaration.getSourceFile()))
	);
}
