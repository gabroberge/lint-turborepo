import type { Symbol as TsSymbol, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * The symbols a property is keyed by, for each declaration that writes its
 * name as a computed key: the `KEY` of `[KEY]: value`. The checker follows
 * imports and aliases, so the symbol is the one that declares the key.
 * Empty for a property with a static name.
 */
export function computedKeySymbols(ts: TypeScript, checker: TypeChecker, property: TsSymbol): TsSymbol[] {
	const keys: TsSymbol[] = [];

	for (const declaration of property.declarations ?? []) {
		const name = ts.getNameOfDeclaration(declaration);
		if (name === undefined || !ts.isComputedPropertyName(name)) {
			continue;
		}

		const key = checker.getTypeAtLocation(name.expression).getSymbol();
		if (key !== undefined) {
			keys.push(key);
		}
	}

	return keys;
}
