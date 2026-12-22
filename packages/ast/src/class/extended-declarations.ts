import type { ClassLikeDeclaration, Declaration, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * The declarations of what the class `extends`, through the imports and
 * aliases that name it: the base class, or each declaration of a merged
 * one. Empty for a class without `extends`, or a base the type checker
 * cannot resolve.
 */
export function extendedDeclarations(
	ts: TypeScript,
	checker: TypeChecker,
	declaration: ClassLikeDeclaration
): readonly Declaration[] {
	const extendsClause = declaration.heritageClauses?.find((clause) => clause.token === ts.SyntaxKind.ExtendsKeyword);
	const base = extendsClause?.types[0];
	if (base === undefined) {
		return [];
	}

	let symbol = checker.getSymbolAtLocation(base.expression);
	if (symbol !== undefined && (symbol.flags & ts.SymbolFlags.Alias) !== 0) {
		symbol = checker.getAliasedSymbol(symbol);
	}

	return symbol?.declarations ?? [];
}
