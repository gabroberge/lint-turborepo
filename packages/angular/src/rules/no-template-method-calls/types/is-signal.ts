import type ts from "typescript";

/**
 * TypeScript names a property keyed by a `unique symbol` `__@<name>@<id>`.
 * Angular brands every signal type (`Signal`, `WritableSignal`,
 * `InputSignal`, `ModelSignal`…) with a property keyed by its `SIGNAL` symbol.
 */
const SIGNAL_PROPERTY_PREFIX = "__@SIGNAL@";

/** Whether the type carries Angular's `SIGNAL` brand. */
export function isSignal(type: ts.Type, checker: ts.TypeChecker): boolean {
	return checker.getPropertiesOfType(type).some((property) => property.name.startsWith(SIGNAL_PROPERTY_PREFIX));
}
