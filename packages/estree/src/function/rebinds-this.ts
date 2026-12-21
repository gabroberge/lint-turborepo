import type { ESTree } from "@oxlint/plugins";

import { isFunctionNode } from "./is-function-node";

/**
 * Whether `this` inside `node` stops meaning the `this` around it: a
 * `function` binds its own, and so does a class body for its members. An
 * arrow function, and a class's superclass, keep the outer `this`.
 */
export function rebindsThis(node: ESTree.Node): boolean {
	if (node.type === "ClassBody") {
		return true;
	}

	return isFunctionNode(node) && node.type !== "ArrowFunctionExpression";
}
