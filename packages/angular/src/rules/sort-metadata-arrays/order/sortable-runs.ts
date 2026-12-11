import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { sortKey } from "./sort-key";

export interface SortableElement {
	element: ESTree.Expression;
	isCall: boolean;
	key: string;
}

/**
 * The elements of an array that can move, in runs of consecutive elements.
 * An element that cannot move ends the run before it, so each run is sorted
 * on its own and the fixed elements keep their place.
 */
export function sortableRuns(array: ESTree.ArrayExpression): SortableElement[][] {
	const runs: SortableElement[][] = [];
	let current: SortableElement[] = [];

	for (const element of array.elements) {
		const key = sortKey(element);
		if (key === null || element === null || element.type === "SpreadElement") {
			runs.push(current);
			current = [];
			continue;
		}

		current.push({ element, isCall: unwrapExpression(element).type === "CallExpression", key });
	}

	runs.push(current);
	return runs.filter((run) => run.length > 1);
}
