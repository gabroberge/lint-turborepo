import type { TypeScript } from "@gabroberge/typescript-ast";
import { resolvedSymbol } from "@gabroberge/typescript-ast";
import type { EntityName, TypeChecker } from "typescript";

/**
 * The name of the class a type alias stands for, through other aliases and
 * with type arguments left out: `UsersService` for `type Users = UsersService`.
 * `null` when the name is not a type alias, or when the alias stands for
 * anything else: a union, an interface, one of its own type parameters, a
 * class without a name.
 */
export function aliasedClass(ts: TypeScript, checker: TypeChecker, name: EntityName): string | null {
	const alias = resolvedSymbol(ts, checker, name);
	if (alias === null || (alias.flags & ts.SymbolFlags.TypeAlias) === 0) {
		return null;
	}

	const declarations = checker.getDeclaredTypeOfSymbol(alias).getSymbol()?.declarations ?? [];

	return declarations.find((declaration) => ts.isClassDeclaration(declaration))?.name?.text ?? null;
}
