import type { ESTree, SourceCode } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { ownedRange } from "./owned-range";
import type { Ranged } from "./ranged";

function ranged(text: string, written: string): Ranged {
	const start = text.indexOf(written);

	return { range: [start, start + written.length] };
}

describe(ownedRange, () => {
	it("spans the comments above the node and at the end of its line", () => {
		expect.assertions(1);

		const text = "a; // after a\n// above b\nb; // after b\n// above c\nc;";
		const comments = ["// after a", "// above b", "// after b", "// above c"].map((written) =>
			ranged(text, written)
		);
		const [afterA, aboveB, afterB, aboveC] = comments;
		const sourceCode = {
			getCommentsAfter: () => [afterB, aboveC],
			getCommentsBefore: () => [afterA, aboveB],
			getTokenBefore: () => ranged(text, "a;"),
			text
		} as unknown as SourceCode;
		const b = ranged(text, "b;") as unknown as ESTree.Node;

		expect(ownedRange(sourceCode, b)).toStrictEqual([text.indexOf("// above b"), text.indexOf("\n// above c")]);
	});
});
