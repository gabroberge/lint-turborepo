import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { SortableElement } from "../order/sortable-runs";
import { slotReplacements } from "./slot-replacements";

const source = "[Bravo, provideAlpha(), Charlie]";

function sortable(key: string, start: number, end: number, isCall = false): SortableElement {
	const element = { ...identifier(key), range: [start, end] } as ESTree.Expression;
	return { element, isCall, key };
}

const bravo = sortable("Bravo", 1, 6);
const provideAlpha = sortable("provideAlpha", 8, 22, true);
const charlie = sortable("Charlie", 24, 31);

describe(slotReplacements, () => {
	it("moves each misplaced element into its sorted slot", () => {
		expect.assertions(1);

		expect(slotReplacements(source, [[bravo, provideAlpha, charlie]])).toStrictEqual([
			{ range: [1, 6], text: "provideAlpha()" },
			{ range: [8, 22], text: "Bravo" }
		]);
	});

	it("returns nothing for a sorted run", () => {
		expect.assertions(1);

		expect(slotReplacements(source, [[provideAlpha, bravo, charlie]])).toStrictEqual([]);
	});
});
