import { unionConstituents } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import { isFieldSignature } from "./is-field-signature";

/**
 * Whether the type is a Signal Forms field: calling it is the call that
 * `@angular/forms` declares to read the state of a field. A function of the
 * application that returns a `FieldState` is not a field.
 */
export function isFieldTree(type: ts.Type): boolean {
	return unionConstituents(type).every((constituent) => {
		const signatures = constituent.getCallSignatures();

		return signatures.length > 0 && signatures.every((signature) => isFieldSignature(signature));
	});
}
