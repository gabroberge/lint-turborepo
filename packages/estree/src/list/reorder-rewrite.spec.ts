import type { ESTree, SourceCode } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { Ranged } from "../range/ranged";
import { reorderRewrite } from "./reorder-rewrite";

interface Neighbors {
	after?: Ranged[];
	before?: Ranged[];
	tokenBefore?: Ranged;
}

function asNodes(...nodes: Ranged[]): ESTree.Node[] {
	return nodes as unknown as ESTree.Node[];
}

function ranged(text: string, written: string): Ranged {
	const start = text.indexOf(written);

	return { range: [start, start + written.length] };
}

function sourceCode(text: string, neighbors: Map<Ranged, Neighbors>): SourceCode {
	return {
		getCommentsAfter: (node: Ranged) => neighbors.get(node)?.after ?? [],
		getCommentsBefore: (node: Ranged) => neighbors.get(node)?.before ?? [],
		getTokenBefore: (node: Ranged) => neighbors.get(node)?.tokenBefore ?? null,
		text
	} as unknown as SourceCode;
}

describe(reorderRewrite, () => {
	it("swaps the nodes between their slots and keeps the text between them", () => {
		expect.assertions(1);

		const text = "{\n\tb;\n\t\ta;\n}";
		const b = ranged(text, "b;");
		const a = ranged(text, "a;");

		expect(reorderRewrite(sourceCode(text, new Map()), asNodes(b, a), [asNodes(a, b)])).toStrictEqual({
			range: [3, 10],
			text: "a;\n\t\tb;"
		});
	});

	it("moves each node with the comments above it and at the end of its line", () => {
		expect.assertions(1);

		const text = "b; // after b\n// above a\na;";
		const b = ranged(text, "b;");
		const a = ranged(text, "a;");
		const afterB = ranged(text, "// after b");
		const aboveA = ranged(text, "// above a");
		const neighbors = new Map<Ranged, Neighbors>([
			[a, { before: [afterB, aboveA], tokenBefore: { range: [1, 2] } }],
			[b, { after: [afterB, aboveA] }]
		]);

		expect(reorderRewrite(sourceCode(text, neighbors), asNodes(b, a), [asNodes(a, b)])).toStrictEqual({
			range: [0, text.length],
			text: "// above a\na;\nb; // after b"
		});
	});

	it("puts a blank line between groups, with the line break the run uses", () => {
		expect.assertions(2);

		const splitAfterC = (text: string): string => {
			const c = ranged(text, "c;");
			const b = ranged(text, "b;");
			const a = ranged(text, "a;");

			return reorderRewrite(sourceCode(text, new Map()), asNodes(c, b, a), [asNodes(c), asNodes(a, b)]).text;
		};

		expect(splitAfterC("{\n\tc;\n\tb;\n\ta;\n}")).toBe("c;\n\n\ta;\n\tb;");
		expect(splitAfterC("{\r\n\tc;\r\n\tb;\r\n\ta;\r\n}")).toBe("c;\r\n\r\n\ta;\r\n\tb;");
	});

	it("breaks the line between groups written on one line", () => {
		expect.assertions(1);

		const text = "b; a;";
		const b = ranged(text, "b;");
		const a = ranged(text, "a;");

		expect(reorderRewrite(sourceCode(text, new Map()), asNodes(b, a), [asNodes(b), asNodes(a)]).text).toBe(
			"b;\n\n a;"
		);
	});

	it("rejects an empty run", () => {
		expect.assertions(1);

		expect(() => reorderRewrite(sourceCode("", new Map()), [], [])).toThrow("expected a non-empty run");
	});
});
