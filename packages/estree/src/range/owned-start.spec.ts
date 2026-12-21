import type { ESTree, SourceCode } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { ownedStart } from "./owned-start";
import type { Ranged } from "./ranged";

function node(text: string, written: string): ESTree.Node {
	return ranged(text, written) as unknown as ESTree.Node;
}

function ranged(text: string, written: string): Ranged {
	const start = text.indexOf(written);

	return { range: [start, start + written.length] };
}

function sourceCode(text: string, tokenBefore: Ranged | null, comments: Ranged[]): SourceCode {
	return { getCommentsBefore: () => comments, getTokenBefore: () => tokenBefore, text } as unknown as SourceCode;
}

describe(ownedStart, () => {
	it("starts at the node without a comment before it", () => {
		expect.assertions(1);

		const text = "a;\n\tb;";

		expect(ownedStart(sourceCode(text, ranged(text, ";"), []), node(text, "b;"))).toBe(4);
	});

	it("starts at the first comment below the previous token", () => {
		expect.assertions(1);

		const text = "a;\n\t// one\n\t/* two */ b;";
		const comments = [ranged(text, "// one"), ranged(text, "/* two */")];

		expect(ownedStart(sourceCode(text, ranged(text, ";"), comments), node(text, "b;"))).toBe(4);
	});

	it("leaves a comment on the previous token's line to that line", () => {
		expect.assertions(1);

		const text = "a; // after a\n\t// before b\n\tb;";
		const comments = [ranged(text, "// after a"), ranged(text, "// before b")];

		expect(ownedStart(sourceCode(text, ranged(text, ";"), comments), node(text, "b;"))).toBe(15);
	});

	it("starts at the node when its only comment is on the previous token's line", () => {
		expect.assertions(1);

		const text = "a; /* after a */ b;";

		expect(ownedStart(sourceCode(text, ranged(text, ";"), [ranged(text, "/* after a */")]), node(text, "b;"))).toBe(
			17
		);
	});

	it("owns every comment before the first token of the file", () => {
		expect.assertions(1);

		const text = "/* header */ a;";

		expect(ownedStart(sourceCode(text, null, [ranged(text, "/* header */")]), node(text, "a;"))).toBe(0);
	});
});
