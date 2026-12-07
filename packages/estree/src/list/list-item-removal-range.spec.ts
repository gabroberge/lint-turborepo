import { describe, expect, it } from "vitest";

import type { Ranged } from "../range/ranged";
import { listItemRemovalRange } from "./list-item-removal-range";

function item(start: number, end: number): Ranged {
	return { range: [start, end] };
}

// "{ first, b, second }" with items at [2, 7], [9, 10], [12, 18].
const first = item(2, 7);
const middle = item(9, 10);
const last = item(12, 18);
const items = [first, middle, last];

describe(listItemRemovalRange, () => {
	describe("when a kept item follows", () => {
		it("runs to the start of the next item", () => {
			expect.assertions(1);

			expect(listItemRemovalRange(items, new Set([first]), 0)).toStrictEqual([2, 9]);
		});

		it("runs to the next item even when that one is removed too", () => {
			expect.assertions(1);

			expect(listItemRemovalRange(items, new Set([first, middle]), 0)).toStrictEqual([2, 9]);
		});
	});

	describe("when nothing kept follows", () => {
		it("runs from the end of the previous item", () => {
			expect.assertions(1);

			expect(listItemRemovalRange(items, new Set([last]), 2)).toStrictEqual([10, 18]);
		});

		it("touches the range of a removed neighbour without overlapping it", () => {
			expect.assertions(2);

			const removed = new Set([middle, last]);

			expect(listItemRemovalRange(items, removed, 1)).toStrictEqual([7, 10]);
			expect(listItemRemovalRange(items, removed, 2)).toStrictEqual([10, 18]);
		});
	});

	describe("when every item is removed", () => {
		it("throws for the first item", () => {
			expect.assertions(1);

			expect(() => listItemRemovalRange([first], new Set([first]), 0)).toThrow(
				"listItemRemovalRange: the list keeps no item, remove the whole list instead"
			);
		});
	});

	describe("when the index is out of range", () => {
		it("throws", () => {
			expect.assertions(1);

			expect(() => listItemRemovalRange(items, new Set(), 3)).toThrow(
				"listItemRemovalRange: index is outside the list"
			);
		});
	});
});
