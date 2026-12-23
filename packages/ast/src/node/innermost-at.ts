import type { Node } from "typescript";

/**
 * What `pick` gives for the innermost node that covers `position`, among
 * `node` and its descendants, for which it gives something: a node is
 * tried after the nodes it holds. `null` when `pick` gives nothing for any.
 */
export function innermostAt<Picked>(
	node: Node,
	position: number,
	pick: (candidate: Node) => Picked | null
): Picked | null {
	const children: Node[] = [];

	node.forEachChild((child) => {
		children.push(child);
	});

	for (const child of children) {
		if (child.pos <= position && position < child.end) {
			const picked = innermostAt(child, position, pick);
			if (picked !== null) {
				return picked;
			}
		}
	}

	return pick(node);
}
