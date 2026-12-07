import type { Comment, SourceCode } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { keepLineBreak } from "./keep-line-break";

function sourceCode(text: string, lineComment: string): SourceCode {
	const start = text.indexOf(lineComment);
	const comment = { range: [start, start + lineComment.length], type: "Line", value: "" } as unknown as Comment;

	return { getAllComments: () => [comment], text } as unknown as SourceCode;
}

describe(keepLineBreak, () => {
	// "{\n\tB, // about B\n\ttype A }": the comment ends at 16, `type A` ends at 24.
	const text = "{\n\tB, // about B\n\ttype A }";

	it("starts on the next line when code follows the removal", () => {
		expect.assertions(1);

		expect(keepLineBreak(sourceCode(text, "// about B"), [16, 24])).toStrictEqual([17, 24]);
	});

	it("keeps the range when the rest of the line is blank", () => {
		expect.assertions(1);

		const blank = "{\n\tB, // about B\n\ttype A\n}";

		expect(keepLineBreak(sourceCode(blank, "// about B"), [16, 24])).toStrictEqual([16, 24]);
	});

	it("keeps a range that does not start after a line comment", () => {
		expect.assertions(1);

		expect(keepLineBreak(sourceCode(text, "// about B"), [3, 6])).toStrictEqual([3, 6]);
	});
});
