import { callbackCall, enclosingFunctions } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { testCallCallback } from "../../../test-call";

/**
 * Whether the innermost function around `node` is the callback written on an
 * `it` / `test` call, not a function nested inside one. A function written on
 * a factory call such as `it.each(table)` is not a test body.
 */
export function isInDirectTestBody(node: ESTree.Node): boolean {
	const [current] = enclosingFunctions(node);

	return current !== undefined && callbackCall(current, testCallCallback) !== null;
}
