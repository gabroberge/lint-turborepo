import type { ESTree, Variable } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isReadWithin } from "./is-read-within";

interface FakeReference {
	range: [number, number];
	read: boolean;
}

function variable(...references: FakeReference[]): Variable {
	return {
		references: references.map(({ range, read }) => ({
			identifier: { range },
			isRead: () => read
		}))
	} as unknown as Variable;
}

const node = { range: [10, 20] } as unknown as ESTree.Node;

describe(isReadWithin, () => {
	it.each([
		["a read inside the node", { range: [12, 13], read: true }],
		["a read that spans the whole node", { range: [10, 20], read: true }]
	] satisfies [string, FakeReference][])("is true for %s", (_, reference) => {
		expect.assertions(1);

		expect(isReadWithin(variable(reference), node)).toBe(true);
	});

	it.each([
		["a read before the node", { range: [5, 6], read: true }],
		["a read after the node", { range: [20, 21], read: true }],
		["a read that crosses the node's end", { range: [19, 21], read: true }],
		["a write inside the node", { range: [12, 13], read: false }]
	] satisfies [string, FakeReference][])("is false for %s", (_, reference) => {
		expect.assertions(1);

		expect(isReadWithin(variable(reference), node)).toBe(false);
	});

	it("is false for a variable with no reference", () => {
		expect.assertions(1);

		expect(isReadWithin(variable(), node)).toBe(false);
	});
});
