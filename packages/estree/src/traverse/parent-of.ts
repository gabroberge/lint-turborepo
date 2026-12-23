import type { ESTree } from "@oxlint/plugins";

/**
 * The parent of `node`, or `null` for a root. Linters do not agree on the
 * `parent` of `Program`: `null` or left unset. Both read as `null` here, so
 * a walk up the tree ends the same way under each.
 */
export function parentOf(node: ESTree.Node): ESTree.Node | null {
	const { parent } = node as { parent?: ESTree.Node | null };

	return parent ?? null;
}
