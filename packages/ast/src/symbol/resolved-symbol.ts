import type { Node, Symbol as TsSymbol, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * The symbol a name refers to where it is written, with imports and
 * re-exports followed to what they name, in whichever file declares it. The
 * name of a shorthand property, `{ name }`, refers to the variable it reads.
 * `null` when the name refers to nothing. An import the program cannot
 * resolve gives a symbol without declarations.
 */
export function resolvedSymbol(ts: TypeScript, checker: TypeChecker, name: Node): TsSymbol | null {
	const symbol = writtenSymbol(ts, checker, name);
	if (symbol === undefined) {
		return null;
	}

	if ((symbol.flags & ts.SymbolFlags.Alias) === 0) {
		return symbol;
	}

	return checker.getAliasedSymbol(symbol);
}

function writtenSymbol(ts: TypeScript, checker: TypeChecker, name: Node): TsSymbol | undefined {
	const { parent } = name;
	if (ts.isShorthandPropertyAssignment(parent) && parent.name === name) {
		return checker.getShorthandAssignmentValueSymbol(parent);
	}

	return checker.getSymbolAtLocation(name);
}
