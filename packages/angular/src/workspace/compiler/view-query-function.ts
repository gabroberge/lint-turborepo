import { isDeclaredInPackage } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

export type ViewQueryFunction = "viewChild" | "viewChildren";

/**
 * Which view query function of `@angular/core` the callee is, under any
 * import name: `viewChild` for `viewChild.required` too. `null` for anything
 * else, a function of the same name declared elsewhere included.
 */
export function viewQueryFunction(checker: ts.TypeChecker, callee: ts.Expression): ViewQueryFunction | null {
	const { ts } = angularCompiler();
	let target = callee;

	if (ts.isPropertyAccessExpression(target) && target.name.text === "required") {
		target = target.expression;
	}

	let symbol = checker.getSymbolAtLocation(target);
	if (symbol !== undefined && (symbol.flags & ts.SymbolFlags.Alias) !== 0) {
		symbol = checker.getAliasedSymbol(symbol);
	}

	const declaration = symbol?.declarations?.[0];
	if (symbol === undefined || declaration === undefined || !isDeclaredInPackage(declaration, "@angular/core")) {
		return null;
	}

	if (symbol.name === "viewChild" || symbol.name === "viewChildren") {
		return symbol.name;
	}

	return null;
}
