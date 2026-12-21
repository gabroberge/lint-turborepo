import type ts from "typescript";

// The plugin does not load `typescript` at runtime: the annotation checks the value against the enum.
const INTERFACE: ts.SymbolFlags.Interface = 64;

/** The declared type of a global interface of the program, or `null` when the program has none by that name. */
export function globalInterface(checker: ts.TypeChecker, name: string): ts.Type | null {
	const symbol = checker.resolveName(name, undefined, INTERFACE, false);
	if (symbol === undefined) {
		return null;
	}

	return checker.getDeclaredTypeOfSymbol(symbol);
}
