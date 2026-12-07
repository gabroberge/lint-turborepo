import type { Comment, ESTree, SourceCode } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { hasLineDirective } from "./has-line-directive";

interface Comments {
	after?: string[];
	before?: string[];
	inside?: string[];
}

// The node is `a;` at [0, 2]. Comments after it sit on its line.
function sourceCode({ after = [], before = [], inside = [] }: Comments): SourceCode {
	const toComment = (value: string): Comment => ({ range: [3, 4], type: "Line", value }) as unknown as Comment;

	return {
		getCommentsAfter: () => after.map(toComment),
		getCommentsBefore: () => before.map(toComment),
		getCommentsInside: () => inside.map(toComment),
		text: "a; ...."
	} as unknown as SourceCode;
}

const node = { range: [0, 2] } as unknown as ESTree.Node;

describe(hasLineDirective, () => {
	it.each([
		[{ before: [" eslint-disable-next-line no-console"] }],
		[{ before: [" oxlint-disable-next-line no-console"] }],
		[{ after: [" eslint-disable-line"] }],
		[{ inside: [" oxlint-disable-line no-console"] }],
		[{ before: [" @ts-expect-error: no types"] }],
		[{ before: ["* @ts-ignore "] }]
	])("finds a line directive in %o", (comments) => {
		expect.assertions(1);

		expect(hasLineDirective(sourceCode(comments), node)).toBe(true);
	});

	it.each([
		[{}],
		[{ before: [" eslint-disable no-console"] }],
		[{ before: [" a note about eslint-disable-line"] }],
		[{ inside: [" plain comment"] }]
	])("finds none in %o", (comments) => {
		expect.assertions(1);

		expect(hasLineDirective(sourceCode(comments), node)).toBe(false);
	});
});
