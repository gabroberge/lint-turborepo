import type { ClassLikeDeclaration, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * Whether a class or an interface that the class `extends` or `implements`
 * has a property or a method named `name`, its own or inherited, so that
 * the member of that name overrides or implements it. A base typed `any`,
 * as one the type checker cannot resolve, might have one: it counts as
 * having it.
 */
export function inheritsMember(
	ts: TypeScript,
	checker: TypeChecker,
	declaration: ClassLikeDeclaration,
	name: string
): boolean {
	const bases = (declaration.heritageClauses ?? []).flatMap((clause) => clause.types);

	return bases.some((base) => {
		const type = checker.getTypeAtLocation(base);

		return (type.flags & ts.TypeFlags.Any) !== 0 || checker.getPropertyOfType(type, name) !== undefined;
	});
}
