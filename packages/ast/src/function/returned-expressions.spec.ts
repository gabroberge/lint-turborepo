import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { sourceFrom } from "../source/source-from";
import { returnedExpressions } from "./returned-expressions";

/** The text of what the first function of `code` returns, `null` for a bare `return`. */
function returned(code: string): (string | null)[] {
	const functions: ts.FunctionLikeDeclaration[] = [];
	const visit = (node: ts.Node): void => {
		if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node)) {
			functions.push(node);

			return;
		}

		ts.forEachChild(node, visit);
	};

	visit(sourceFrom(ts, code));

	const [first] = functions;
	if (first === undefined) {
		throw new Error("returned: expected a function");
	}

	return returnedExpressions(ts, first).map((expression) => expression?.getText() ?? null);
}

describe(returnedExpressions, () => {
	describe("when the function has a block body", () => {
		it("gives the expression of each return in order", () => {
			expect.assertions(1);

			const code = lines(
				"function pick(first: boolean) {",
				"	if (first) {",
				"		return 1;",
				"	}",
				"	return 2;",
				"}"
			);

			expect(returned(code)).toStrictEqual(["1", "2"]);
		});

		it("gives null for a bare return", () => {
			expect.assertions(1);

			expect(returned("function stop() { return; }")).toStrictEqual([null]);
		});

		it("leaves out the returns of nested functions", () => {
			expect.assertions(1);

			const code = lines(
				"function outer() {",
				"	const inner = () => { return 1; };",
				"	class Local { read() { return 2; } }",
				"	return 3;",
				"}"
			);

			expect(returned(code)).toStrictEqual(["3"]);
		});
	});

	describe("when the function has no block body", () => {
		it("gives the expression body of an arrow function", () => {
			expect.assertions(1);

			expect(returned("const read = () => ({ module: Example });")).toStrictEqual(["({ module: Example })"]);
		});

		it("gives nothing for a function without a body", () => {
			expect.assertions(1);

			expect(returned("declare function read(): number;")).toStrictEqual([]);
		});
	});
});
