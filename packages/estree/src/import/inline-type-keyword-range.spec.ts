import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { inlineTypeKeywordRange } from "./inline-type-keyword-range";

describe(inlineTypeKeywordRange, () => {
	it("runs from the specifier to the imported name", () => {
		expect.assertions(1);

		// "type A as B" at offset 10
		const specifier = {
			imported: { range: [15, 16] },
			range: [10, 21],
			type: "ImportSpecifier"
		} as unknown as ESTree.ImportSpecifier;

		expect(inlineTypeKeywordRange(specifier)).toStrictEqual([10, 15]);
	});

	it("runs from an export specifier to its local name", () => {
		expect.assertions(1);

		const specifier = {
			local: { range: [15, 16] },
			range: [10, 16],
			type: "ExportSpecifier"
		} as unknown as ESTree.ExportSpecifier;

		expect(inlineTypeKeywordRange(specifier)).toStrictEqual([10, 15]);
	});
});
