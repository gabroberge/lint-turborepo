import { endOf, startOf } from "@gabroberge/oxlint-estree";

import { compareSortable } from "../order/compare-sortable";
import type { SortableElement } from "../order/sortable-runs";

export interface SlotReplacement {
	range: [number, number];
	text: string;
}

/**
 * The text each misplaced element's slot receives once its run is sorted.
 * Elements trade places and the separators between them stay, so line breaks,
 * indentation and a trailing comma are kept. Equal keys keep their order.
 * An empty list means every run is already sorted.
 */
export function slotReplacements(source: string, runs: readonly SortableElement[][]): SlotReplacement[] {
	return runs.flatMap((run) => {
		const sorted = run.toSorted(compareSortable);

		return run.flatMap((slot, index) => {
			const moved = sorted[index];
			if (moved === undefined || moved === slot) {
				return [];
			}

			return [
				{
					range: [startOf(slot.element), endOf(slot.element)],
					text: source.slice(startOf(moved.element), endOf(moved.element))
				}
			];
		});
	});
}
