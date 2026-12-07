import type { ESTree, SourceCode } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { ownedLineStart } from "./owned-line-start";
import type { Ranged } from "./ranged";

function sourceCode(text: string, comments: Ranged[]): SourceCode {
	return { getCommentsBefore: () => comments, text } as unknown as SourceCode;
}

// "a;\n  // note\n  b;" with the comment at [5, 12] and `b;` at [15, 17].
const text = "a;\n  // note\n  b;";
const node = { range: [15, 17] } as unknown as ESTree.Node;

describe(ownedLineStart, () => {
	it("starts at the line of the first leading comment", () => {
		expect.assertions(1);

		expect(ownedLineStart(sourceCode(text, [{ range: [5, 12] }]), node)).toBe(3);
	});

	it("starts at the node's own line without a leading comment", () => {
		expect.assertions(1);

		expect(ownedLineStart(sourceCode(text, []), node)).toBe(13);
	});
});
