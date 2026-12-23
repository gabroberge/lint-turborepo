import type { ESTree } from "@oxlint/plugins";

/**
 * Leaves the root above `node` with a `parent` of `undefined`, as a linter
 * that sets `null` on no root does, and returns `node`. Reads `parent`.
 */
export function unsetRootParent<T extends ESTree.Node>(node: T): T {
	let root: ESTree.Node = node;

	while (root.parent !== null) {
		root = root.parent;
	}

	Object.assign(root, { parent: undefined });

	return node;
}
