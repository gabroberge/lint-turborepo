import type { ESTree } from "@oxlint/plugins";

import { isTransparent } from "./is-transparent";

/**
 * The outermost expression that only wraps `node`, through transparent
 * wrappers and `await`, found through `parent`: the whole of
 * `(await node)!` for `node`. `node` itself when nothing wraps it. The
 * reverse of `unwrapAwaitedExpression`.
 */
export function wrappingAwaitedExpression(node: ESTree.Node): ESTree.Node {
	let current = node;

	while (current.parent !== null && wraps(current.parent)) {
		current = current.parent;
	}

	return current;
}

function wraps(parent: ESTree.Node): boolean {
	return parent.type === "AwaitExpression" || isTransparent(parent);
}
