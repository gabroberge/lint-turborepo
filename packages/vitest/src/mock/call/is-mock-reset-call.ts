import type { ESTree } from "@oxlint/plugins";

import { calledMethodName } from "./called-method-name";

const RESET_METHODS: ReadonlySet<string> = new Set(["mockReset", "mockRestore"]);

/**
 * `.mockReset()` or `.mockRestore()` on any object: both drop a configured
 * value. `.mockClear()` only clears recorded calls and is not a reset.
 */
export function isMockResetCall(call: ESTree.CallExpression): boolean {
	const method = calledMethodName(call);
	return method !== null && RESET_METHODS.has(method);
}
