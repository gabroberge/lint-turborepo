import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { inlineTypeKeywordRange } from "./inline-type-keyword-range";

function specifierAt(text: string, written: string): ESTree.ImportSpecifier {
	const start = text.indexOf(written);

	return { range: [start, start + written.length], type: "ImportSpecifier" } as unknown as ESTree.ImportSpecifier;
}

describe(inlineTypeKeywordRange, () => {
	it("runs from the keyword to the name", () => {
		expect.assertions(1);

		const text = 'import { type A as B } from "x";';

		expect(inlineTypeKeywordRange(text, specifierAt(text, "type A as B"))).toStrictEqual([9, 14]);
	});

	it("stops before a comment after the keyword", () => {
		expect.assertions(1);

		const text = 'import { type /* a */ A } from "x";';

		expect(inlineTypeKeywordRange(text, specifierAt(text, "type /* a */ A"))).toStrictEqual([9, 14]);
	});

	it("takes a line break after the keyword", () => {
		expect.assertions(1);

		const text = 'export { type\n\tA } from "x";';

		expect(inlineTypeKeywordRange(text, specifierAt(text, "type\n\tA"))).toStrictEqual([9, 15]);
	});
});
