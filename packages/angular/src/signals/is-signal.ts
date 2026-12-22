import type ts from "typescript";

import { isSignalBrand } from "./is-signal-brand";

/**
 * Whether the type is an Angular signal: `Signal`, `WritableSignal`,
 * `InputSignal`, `ModelSignal` and every type derived from them carry the
 * `SIGNAL` brand.
 */
export function isSignal(type: ts.Type, checker: ts.TypeChecker): boolean {
	return checker.getPropertiesOfType(type).some((property) => isSignalBrand(property, checker));
}
