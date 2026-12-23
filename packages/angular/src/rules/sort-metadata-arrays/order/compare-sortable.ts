import { compareText } from "@gabroberge/oxlint-estree";

import type { SortableElement } from "./sortable-runs";

/**
 * Calls, such as `RouterModule.forRoot(routes)` or `provideRouter(routes)`,
 * come before every other element, then each group sorts by key.
 */
export function compareSortable(left: SortableElement, right: SortableElement): number {
	if (left.isCall !== right.isCall) {
		return Number(right.isCall) - Number(left.isCall);
	}

	return compareText(left.key, right.key);
}
