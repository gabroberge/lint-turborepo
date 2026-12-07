import { callOfArgument, enclosingFunctions, lastFunctionArgument } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isBeforeEachCall } from "../../../test-call";

/**
 * Whether the innermost function around `node` is the callback written on a
 * `beforeEach` call, not a function nested inside one. A setup passed by
 * reference is not written there.
 */
export function isInDirectBeforeEach(node: ESTree.Node): boolean {
	const [current] = enclosingFunctions(node);
	if (current === undefined) {
		return false;
	}

	const call = callOfArgument(current);

	return call !== null && isBeforeEachCall(call) && lastFunctionArgument(call) === current;
}
