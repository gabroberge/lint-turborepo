import type { ESTree } from "@oxlint/plugins";

import type { FunctionNode } from "../function/function-node";
import { callOfArgument } from "./call-of-argument";

/**
 * The call that receives `callback` as an argument, when `callbackOf` picks
 * `callback` as that call's callback. `null` when `callback` is not an
 * argument, or is an argument the call does not treat as its callback.
 */
export function callbackCall(
	callback: FunctionNode,
	callbackOf: (call: ESTree.CallExpression) => FunctionNode | null
): ESTree.CallExpression | null {
	const call = callOfArgument(callback);
	if (call === null || callbackOf(call) !== callback) {
		return null;
	}

	return call;
}
