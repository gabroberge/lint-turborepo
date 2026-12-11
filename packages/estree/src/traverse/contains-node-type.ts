import type { ESTree } from "@oxlint/plugins";

import { traverse } from "./traverse";

/** Whether `node` or one of its descendants has the given type. */
export function containsNodeType(node: ESTree.Node, type: string): boolean {
	let found = false;

	traverse(node, (current) => {
		if (current.type !== type) {
			return undefined;
		}

		found = true;
		return "stop";
	});

	return found;
}
