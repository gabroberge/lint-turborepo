import type { ESTree } from "@oxlint/plugins";

import { blockStatement } from "./block-statement";

/** A bare anonymous, synchronous `FunctionExpression` node without parameters, with `body` as its block. */
export function functionExpression(body: ESTree.BlockStatement = blockStatement()): ESTree.Function {
	return {
		async: false,
		body,
		expression: false,
		generator: false,
		id: null,
		params: [],
		type: "FunctionExpression"
	} as unknown as ESTree.Function;
}
