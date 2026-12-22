import { computedKeySymbols, isDeclaredInPackage } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import { typescript } from "../../../workspace";

/**
 * Whether the property is keyed by the `SIGNAL` symbol that `@angular/core`
 * declares: the brand of every Angular signal type. The key is identified
 * by its declaration, so a property keyed by another symbol of that name is
 * not a brand.
 */
export function isSignalBrand(property: ts.Symbol, checker: ts.TypeChecker): boolean {
	return computedKeySymbols(typescript(), checker, property).some((key) => {
		if (key.name !== "SIGNAL") {
			return false;
		}

		return (key.declarations ?? []).some((declaration) => isDeclaredInPackage(declaration, "@angular/core"));
	});
}
