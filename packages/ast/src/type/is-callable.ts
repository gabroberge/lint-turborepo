import type { Type, TypeChecker } from "typescript";

import { unionConstituents } from "./union-constituents";

/**
 * Whether a value of the type, once known not to be `null` or `undefined`,
 * can be called. A union can when each of its types can.
 */
export function isCallable(checker: TypeChecker, type: Type): boolean {
	return unionConstituents(checker.getNonNullableType(type)).every(
		(constituent) => constituent.getCallSignatures().length > 0
	);
}
