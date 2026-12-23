import type { ESTree } from "@oxlint/plugins";

import { parentOf } from "../traverse/parent-of";
import type { FunctionNode } from "./function-node";
import { isFunctionNode } from "./is-function-node";

/**
 * The functions that contain `node`, innermost first, found through `parent`.
 * `node` itself is not included, even when it is a function.
 */
export function enclosingFunctions(node: ESTree.Node): FunctionNode[] {
	const functions: FunctionNode[] = [];
	let current = parentOf(node);

	while (current !== null) {
		if (isFunctionNode(current)) {
			functions.push(current);
		}

		current = parentOf(current);
	}

	return functions;
}
