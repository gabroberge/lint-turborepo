import { identifier } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { compareSortable } from "./compare-sortable";
import type { SortableElement } from "./sortable-runs";

function sortable(key: string, isCall: boolean): SortableElement {
	return { element: identifier(key), isCall, key };
}

describe(compareSortable, () => {
	it("puts a call before any other element", () => {
		expect.assertions(2);

		expect(compareSortable(sortable("Zoo", true), sortable("Alpha", false))).toBeLessThan(0);
		expect(compareSortable(sortable("Alpha", false), sortable("Zoo", true))).toBeGreaterThan(0);
	});

	it("sorts elements of the same group by key", () => {
		expect.assertions(2);

		expect(compareSortable(sortable("Router", true), sortable("Store", true))).toBeLessThan(0);
		expect(compareSortable(sortable("Store", false), sortable("Router", false))).toBeGreaterThan(0);
	});
});
