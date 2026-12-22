import type { ESTree } from "@oxlint/plugins";

import { traverse } from "../traverse/traverse";
import type { FunctionNode } from "./function-node";
import { isFunctionNode } from "./is-function-node";

/**
 * What a function returns, in source order: the expression body of an arrow,
 * or the argument of each `return` of its own body, with `null` for a bare
 * `return`. The returns of nested functions are not its own. A function
 * without a body returns nothing.
 */
export function returnedExpressions(node: FunctionNode): (ESTree.Expression | null)[] {
	const body = node.body;
	if (body === null) {
		return [];
	}

	if (body.type !== "BlockStatement") {
		return [body];
	}

	const returned: (ESTree.Expression | null)[] = [];
	traverse(body, (descendant) => {
		if (isFunctionNode(descendant)) {
			return "skip";
		}

		if (descendant.type === "ReturnStatement") {
			returned.push(descendant.argument);

			return "skip";
		}

		return undefined;
	});

	return returned;
}
