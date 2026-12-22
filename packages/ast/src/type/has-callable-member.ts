import type { Type, TypeChecker } from "typescript";

import { isCallable } from "./is-callable";
import { unionConstituents } from "./union-constituents";

/**
 * Whether a value of the type, once known not to be `null` or `undefined`,
 * has a member `name` that can be called. A union has one when each of its
 * types has. `any` and `unknown` have none.
 */
export function hasCallableMember(checker: TypeChecker, type: Type, name: string): boolean {
	return unionConstituents(checker.getNonNullableType(type)).every((constituent) => {
		const member = checker.getPropertyOfType(constituent, name);

		return member !== undefined && isCallable(checker, checker.getTypeOfSymbol(member));
	});
}
