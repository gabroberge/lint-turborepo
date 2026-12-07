import type { ESTree } from "@oxlint/plugins";

import type { FunctionNode } from "./function-node";

/**
 * The nodes a function runs at its top level: the statements of its block
 * body, or the expression of an expression-bodied arrow. A function without a
 * body has none.
 */
export function functionBodyNodes(node: FunctionNode): readonly ESTree.Node[] {
	const body = node.body;
	if (body === null) {
		return [];
	}

	if (body.type === "BlockStatement") {
		return body.body;
	}

	return [body];
}
