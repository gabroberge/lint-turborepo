import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { FunctionNode } from "./function-node";
import { returnedExpressions } from "./returned-expressions";

/** The source text of what the first function of `code` returns, with `null` for a bare `return`. */
function returned(...code: string[]): (string | null)[] | undefined {
	const [found] = visitCode<(string | null)[]>(lines(...code), "index.ts", (context, collect) => {
		const visit = (node: FunctionNode): void => {
			collect(
				returnedExpressions(node).map((expression) => {
					if (expression === null) {
						return null;
					}

					return context.sourceCode.getText(expression);
				})
			);
		};

		return { ArrowFunctionExpression: visit, FunctionDeclaration: visit };
	});

	return found;
}

describe(returnedExpressions, () => {
	describe("when the function is an arrow with an expression body", () => {
		it("returns the expression", () => {
			expect.assertions(1);

			expect(returned("const build = () => ({ module: UsersModule });")).toStrictEqual([
				"{ module: UsersModule }"
			]);
		});
	});

	describe("when the function has a block body", () => {
		it("returns the argument of each return, in source order", () => {
			expect.assertions(1);

			const found = returned(
				"function build(cached: boolean) {",
				"\tif (cached) {",
				"\t\treturn cache;",
				"\t}",
				"\tfor (const candidate of candidates) {",
				"\t\treturn candidate;",
				"\t}",
				"\treturn create();",
				"}"
			);

			expect(found).toStrictEqual(["cache", "candidate", "create()"]);
		});

		it("returns null for a bare return", () => {
			expect.assertions(1);

			expect(returned("function build() {", "\treturn;", "}")).toStrictEqual([null]);
		});

		it("returns nothing for a body without a return", () => {
			expect.assertions(1);

			expect(returned("function build() {", "\tregister();", "}")).toStrictEqual([]);
		});

		it.each([
			["a nested arrow", "\tconst create = () => { return inner; };"],
			["a nested function declaration", "\tfunction create() { return inner; }"],
			["a method of a nested class", "\tclass Factory { create() { return inner; } }"]
		])("leaves out the returns of %s", (_, nested) => {
			expect.assertions(1);

			expect(returned("function build() {", nested, "\treturn outer;", "}")).toStrictEqual(["outer"]);
		});
	});

	describe("when the function has no body", () => {
		it("returns nothing", () => {
			expect.assertions(1);

			const declared = { body: null, type: "FunctionExpression" } as unknown as FunctionNode;

			expect(returnedExpressions(declared)).toStrictEqual([]);
		});
	});
});
