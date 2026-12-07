import { endOf } from "../range/end-of";
import type { Ranged } from "../range/ranged";
import { startOf } from "../range/start-of";

/**
 * The text to delete so the item at `index` leaves a comma-separated list
 * together with one comma: import or export specifiers, arguments, array
 * elements, object properties.
 *
 * An item followed by one that stays takes the comma after it. Otherwise it
 * takes the comma before it, so the last item that stays does not end with a
 * dangling comma. Ranges of neighbouring removed items touch but never
 * overlap, so they can go in one fix.
 *
 * Text between two items, such as a comment, goes with the removed item.
 */
export function listItemRemovalRange<Item extends Ranged>(
	items: readonly Item[],
	removed: ReadonlySet<Item>,
	index: number
): [number, number] {
	const item = items[index];
	if (item === undefined) {
		throw new Error("listItemRemovalRange: index is outside the list");
	}

	const next = items[index + 1];
	const keptAfter = items.slice(index + 1).some((other) => !removed.has(other));
	if (next !== undefined && keptAfter) {
		return [startOf(item), startOf(next)];
	}

	const previous = items[index - 1];
	if (previous === undefined) {
		throw new Error("listItemRemovalRange: the list keeps no item, remove the whole list instead");
	}

	return [endOf(previous), endOf(item)];
}
