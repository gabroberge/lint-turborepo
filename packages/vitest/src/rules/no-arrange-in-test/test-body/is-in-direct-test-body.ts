import { callOfArgument, enclosingFunctions, lastFunctionArgument } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { testFunctionName } from "../../../test-call";

/**
 * Whether the innermost function around `node` is the callback written on an
 * `it` / `test` call, not a function nested inside one.
 */
export function isInDirectTestBody(node: ESTree.Node): boolean {
	const [current] = enclosingFunctions(node);
	if (current === undefined) {
		return false;
	}

	const call = callOfArgument(current);

	return call !== null && testFunctionName(call.callee) !== null && lastFunctionArgument(call) === current;
}
