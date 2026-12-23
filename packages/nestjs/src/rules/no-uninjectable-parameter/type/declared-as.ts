import type { TypeScript } from "@gabroberge/typescript-ast";
import { resolvedSymbol } from "@gabroberge/typescript-ast";
import type { EntityName, TypeChecker } from "typescript";

/**
 * What the name of a type reference is declared as, imports followed:
 * - `class`: a class, alone or merged with an interface;
 * - `interface`, `alias`: an interface or a type alias that no value shares
 *   its name with;
 * - `unresolved`: the program has no declaration for the name, because it
 *   is not declared or its module cannot be resolved;
 * - `other`: anything else. A name a value also declares, such as a
 *   constant beside an interface or an enum, is among them: what is emitted
 *   for it depends on that value.
 */
export type DeclaredAs = "alias" | "class" | "interface" | "other" | "unresolved";

export function declaredAs(ts: TypeScript, checker: TypeChecker, name: EntityName): DeclaredAs {
	const symbol = resolvedSymbol(ts, checker, name);

	// For a name it cannot resolve, the checker gives a symbol of its own making, without declarations.
	if (symbol?.declarations === undefined || symbol.declarations.length === 0) {
		return "unresolved";
	}

	if ((symbol.flags & ts.SymbolFlags.Class) !== 0) {
		return "class";
	}

	if ((symbol.flags & ts.SymbolFlags.Value) !== 0) {
		return "other";
	}

	if ((symbol.flags & ts.SymbolFlags.Interface) !== 0) {
		return "interface";
	}

	if ((symbol.flags & ts.SymbolFlags.TypeAlias) !== 0) {
		return "alias";
	}

	return "other";
}
