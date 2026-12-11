import { callbackCall, enclosingFunctions } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { beforeEachCallback } from "../../../test-call";

/**
 * Whether the innermost function around `node` is the callback written on a
 * `beforeEach` call, not a function nested inside one.
 */
export function isInDirectBeforeEach(node: ESTree.Node): boolean {
	const [current] = enclosingFunctions(node);

	return current !== undefined && callbackCall(current, beforeEachCallback) !== null;
}
