import type { ESTree } from "@oxlint/plugins";

import { rebindsThis } from "../function/rebinds-this";
import { traverse } from "../traverse/traverse";

/**
 * The `this` and `super` nodes in `node` that mean the same `this` as `node`
 * itself, so code reached through them runs on that instance. Those inside a
 * nested `function` or class body, which bind their own `this`, are left out;
 * those inside an arrow function count.
 */
export function instanceReferences(node: ESTree.Node): (ESTree.Super | ESTree.ThisExpression)[] {
	const references: (ESTree.Super | ESTree.ThisExpression)[] = [];

	traverse(node, (child) => {
		if (child !== node && rebindsThis(child)) {
			return "skip";
		}

		if (child.type === "ThisExpression" || child.type === "Super") {
			references.push(child);
		}

		return undefined;
	});

	return references;
}
