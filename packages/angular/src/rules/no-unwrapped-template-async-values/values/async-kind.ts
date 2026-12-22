import { isSubscribable, isThenable } from "@gabroberge/typescript-ast";
import type { Type, TypeChecker } from "typescript";

/** What an async value is, as the template reads it: an observable-like value or a promise-like one. */
export type AsyncKind = "observable" | "promise";

/**
 * Whether a value of the type, once known not to be `null` or `undefined`,
 * is always subscribable or always thenable, or `null` when it is neither,
 * or both kinds in a union. The type decides, not the name of what holds it.
 */
export function asyncKind(checker: TypeChecker, type: Type): AsyncKind | null {
	if (isSubscribable(checker, type)) {
		return "observable";
	}

	if (isThenable(checker, type)) {
		return "promise";
	}

	return null;
}
