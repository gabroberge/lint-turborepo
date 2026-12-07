import type { ESTree } from "@oxlint/plugins";

import { asArray } from "../list/as-array";
import { isNode } from "./is-node";

const skippedKeys = new Set(["end", "loc", "parent", "range", "start"]);

/**
 * Visit `node` and its descendants depth first, each node once. `visit`
 * returns `"skip"` to ignore the children of the node it was given, or
 * `"stop"` to end the whole walk.
 */
export function traverse(
	node: ESTree.Node,
	visit: (node: ESTree.Node) => "skip" | "stop" | undefined,
	seen: WeakSet<object> = new WeakSet<object>()
): void {
	walk(node, visit, seen);
}

/** Returns true once a visit has stopped the walk. */
function walk(
	node: ESTree.Node,
	visit: (node: ESTree.Node) => "skip" | "stop" | undefined,
	seen: WeakSet<object>
): boolean {
	if (seen.has(node)) {
		return false;
	}

	seen.add(node);
	const control = visit(node);
	if (control === "stop") {
		return true;
	}

	if (control === "skip") {
		return false;
	}

	for (const [key, value] of Object.entries(node)) {
		if (skippedKeys.has(key)) {
			continue;
		}

		const items = asArray<unknown>(value);
		for (const item of items) {
			if (isNode(item) && walk(item, visit, seen)) {
				return true;
			}
		}
	}

	return false;
}
