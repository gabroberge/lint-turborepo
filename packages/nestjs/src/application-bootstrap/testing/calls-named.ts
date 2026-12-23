import { startOf, traverse, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** The calls of the function `name` under `root`, as in `name()`, in source order. */
export function callsNamed(root: ESTree.Node, name: string): ESTree.CallExpression[] {
	const calls: ESTree.CallExpression[] = [];

	traverse(root, (node) => {
		if (node.type === "CallExpression") {
			const callee = unwrapExpression(node.callee);
			if (callee.type === "Identifier" && callee.name === name) {
				calls.push(node);
			}
		}

		return undefined;
	});

	return calls.toSorted((left, right) => startOf(left) - startOf(right));
}
