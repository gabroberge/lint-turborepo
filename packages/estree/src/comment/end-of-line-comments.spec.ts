import type { Comment, ESTree, SourceCode } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { endOfLineComments } from "./end-of-line-comments";

function comment(text: string, written: string): Comment {
	const start = text.indexOf(written);

	return { range: [start, start + written.length], type: "Block", value: "" } as unknown as Comment;
}

function sourceCode(text: string, after: Comment[]): SourceCode {
	return { getCommentsAfter: () => after, text } as unknown as SourceCode;
}

const node = { range: [0, 2] } as unknown as ESTree.Node;

describe(endOfLineComments, () => {
	it("ends at the node without a comment after it", () => {
		expect.assertions(1);

		expect(endOfLineComments(sourceCode("a;\nb;", []), node)).toBe(2);
	});

	it("takes every comment on the node's line", () => {
		expect.assertions(1);

		const text = "a; /* one */ // two\nb;";

		expect(endOfLineComments(sourceCode(text, [comment(text, "/* one */"), comment(text, "// two")]), node)).toBe(
			19
		);
	});

	it("leaves a comment on the next line", () => {
		expect.assertions(1);

		const text = "a; /* one */\n// next\nb;";

		expect(endOfLineComments(sourceCode(text, [comment(text, "/* one */"), comment(text, "// next")]), node)).toBe(
			12
		);
	});
});
