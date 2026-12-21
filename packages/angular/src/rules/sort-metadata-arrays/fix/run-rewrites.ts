import type { ReorderRewrite } from "@gabroberge/oxlint-estree";
import { reorderRewrite } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { compareSortable } from "../order/compare-sortable";
import type { SortableElement } from "../order/sortable-runs";

/**
 * One rewrite for each run that is not sorted. Elements trade places and the
 * separators between them stay, so line breaks, indentation and a trailing
 * comma are kept. Equal keys keep their order. An empty list means every run
 * is already sorted.
 */
export function runRewrites(sourceCode: SourceCode, runs: readonly SortableElement[][]): ReorderRewrite[] {
	return runs.flatMap((run) => {
		const sorted = run.toSorted(compareSortable);
		if (sorted.every((element, index) => element === run[index])) {
			return [];
		}

		return [reorderRewrite(sourceCode, elementsOf(run), [elementsOf(sorted)])];
	});
}

function elementsOf(run: readonly SortableElement[]): ESTree.Expression[] {
	return run.map((slot) => slot.element);
}
