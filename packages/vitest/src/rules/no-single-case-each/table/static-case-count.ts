import type { ESTree } from "@oxlint/plugins";

import { staticTableRows } from "../../../test-call";

/**
 * Returns the number of cases when `table` is a static array with no spreads.
 * Returns null when the table is not a static array.
 */
export function staticCaseCount(table: ESTree.Expression | ESTree.SpreadElement | undefined): number | null {
	const rows = staticTableRows(table);
	if (rows === null) {
		return null;
	}

	return rows.length;
}
