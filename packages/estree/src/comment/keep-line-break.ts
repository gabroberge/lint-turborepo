import type { SourceCode } from "@oxlint/plugins";

import { endOf } from "../range/end-of";

/**
 * A removal range that cannot comment out code. A removal that starts right
 * after a line comment takes the line break that ends the comment. When code
 * follows the removal on its line, that code would end up in the comment, so
 * the range starts on the next line instead.
 */
export function keepLineBreak(sourceCode: SourceCode, range: [number, number]): [number, number] {
	const { text } = sourceCode;
	const [start, end] = range;
	const afterLineComment = sourceCode
		.getAllComments()
		.some((comment) => comment.type === "Line" && endOf(comment) === start);
	if (!afterLineComment) {
		return range;
	}

	const blankRestOfLine = /[\t ]*(?:\r?\n|$)/uy;
	blankRestOfLine.lastIndex = end;
	if (blankRestOfLine.test(text)) {
		return range;
	}

	return [text.indexOf("\n", start) + 1, end];
}
