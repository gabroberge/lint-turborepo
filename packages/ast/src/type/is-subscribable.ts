import type { Type, TypeChecker } from "typescript";

import { hasCallableMember } from "./has-callable-member";

/**
 * Whether a value of the type, once known not to be `null` or `undefined`,
 * can be subscribed to: it has a `subscribe` method, as an RxJS
 * `Observable`, a `Subject` and anything `Subscribable` do. A union can when
 * each of its types can.
 */
export function isSubscribable(checker: TypeChecker, type: Type): boolean {
	return hasCallableMember(checker, type, "subscribe");
}
