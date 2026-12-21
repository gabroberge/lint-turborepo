import type ts from "typescript";

import { isFieldState } from "./is-field-state";

/** Whether the type is a Signal Forms field: every call of it returns a `FieldState`. */
export function isFieldTree(type: ts.Type): boolean {
	const signatures = type.getCallSignatures();

	return signatures.length > 0 && signatures.every((signature) => isFieldState(signature.getReturnType()));
}
