import type { ESTree } from "@oxlint/plugins";

import { blockStatement } from "./block-statement";

/**
 * A bare synchronous `ArrowFunctionExpression` node without parameters; its `body` is an empty block unless given,
 * and `overrides` adds parameters or makes it async.
 */
export function arrowFunctionExpression(
	body: ESTree.BlockStatement | ESTree.Expression = blockStatement(),
	overrides: Partial<ESTree.ArrowFunctionExpression> = {}
): ESTree.ArrowFunctionExpression {
	return {
		async: false,
		body,
		expression: body.type !== "BlockStatement",
		generator: false,
		params: [],
		type: "ArrowFunctionExpression",
		...overrides
	} as unknown as ESTree.ArrowFunctionExpression;
}
