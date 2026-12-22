import type ts from "typescript";

import { isStateRead } from "./is-state-read";

/**
 * Whether calling a value of this type calls a method: the type is known,
 * callable, and neither a signal nor a Signal Forms field. A callee Angular
 * gives no type, or `any`, is not a method.
 */
export function isMethod(type: ts.Type | null, checker: ts.TypeChecker): boolean {
	if (type === null) {
		return false;
	}

	const callee = checker.getNonNullableType(type);

	return callee.getCallSignatures().length > 0 && !isStateRead(callee, checker);
}
