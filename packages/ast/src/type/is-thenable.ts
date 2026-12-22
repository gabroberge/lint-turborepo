import type { Type, TypeChecker } from "typescript";

import { hasCallableMember } from "./has-callable-member";

/**
 * Whether a value of the type, once known not to be `null` or `undefined`,
 * is thenable: it has a `then` method, as a `Promise` and a `PromiseLike`
 * do. A union is when each of its types is.
 */
export function isThenable(checker: TypeChecker, type: Type): boolean {
	return hasCallableMember(checker, type, "then");
}
