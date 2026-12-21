import type { ESTree, SourceCode } from "@oxlint/plugins";

import { ownedRange } from "../range/owned-range";

export interface ReorderRewrite {
	range: [number, number];
	text: string;
}

/**
 * One replacement that writes the consecutive nodes of `run` as `groups`, each
 * in its order, with a blank line between two groups. Together the groups
 * hold each node of `run` once; a single group is a plain reorder. Each node
 * moves with the text `ownedRange` gives it into the slot of the node it
 * replaces. The text between slots stays, so line breaks and indentation do.
 */
export function reorderRewrite(
	sourceCode: SourceCode,
	run: readonly ESTree.Node[],
	groups: readonly (readonly ESTree.Node[])[]
): ReorderRewrite {
	const slots = run.map((node) => ownedRange(sourceCode, node));
	const first = slots[0];
	const last = slots.at(-1);
	if (first === undefined || last === undefined) {
		throw new Error("reorderRewrite: expected a non-empty run");
	}

	const groupEnds = lastIndexes(groups.slice(0, -1));
	const pieces = groups.flat().flatMap((node, index) => {
		const moved = sourceCode.text.slice(...ownedRange(sourceCode, node));
		const slot = slots[index];
		const nextSlot = slots[index + 1];
		if (slot === undefined || nextSlot === undefined) {
			return [moved];
		}

		const separator = sourceCode.text.slice(slot[1], nextSlot[0]);
		if (!groupEnds.has(index)) {
			return [moved, separator];
		}

		return [moved, blankLineBefore(separator), separator];
	});

	return { range: [first[0], last[1]], text: pieces.join("") };
}

/** The text that, put before `separator`, leaves a blank line between two nodes. */
function blankLineBefore(separator: string): string {
	const lineBreak = /\r?\n/u.exec(separator)?.[0];
	if (lineBreak === undefined) {
		return "\n\n";
	}

	return lineBreak;
}

/** The index, among the nodes of `groups` in order, of each group's last node. */
function lastIndexes(groups: readonly (readonly ESTree.Node[])[]): Set<number> {
	const ends = new Set<number>();
	let end = -1;
	for (const group of groups) {
		end += group.length;
		ends.add(end);
	}

	return ends;
}
