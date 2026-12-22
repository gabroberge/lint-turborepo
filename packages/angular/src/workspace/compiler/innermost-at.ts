import type ts from "typescript";

/**
 * What `pick` gives for the innermost node that covers `position`, among
 * `node` and its descendants, for which it gives something: a node is
 * tried after the nodes it holds. `null` when `pick` gives nothing for any.
 */
export function innermostAt<Picked>(
	node: ts.Node,
	position: number,
	pick: (candidate: ts.Node) => Picked | null
): Picked | null {
	const children: ts.Node[] = [];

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
