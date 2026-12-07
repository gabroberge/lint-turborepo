import { describe, expect, it } from "vitest";

import { functionKeywords } from "./function-keywords";
import type { FunctionNode } from "./function-node";

function fn(type: FunctionNode["type"], async: boolean, generator: boolean): FunctionNode {
	return { async, generator, type } as unknown as FunctionNode;
}

describe(functionKeywords, () => {
	it.each([
		[fn("ArrowFunctionExpression", false, false), ""],
		[fn("ArrowFunctionExpression", true, false), "async "],
		[fn("FunctionExpression", false, false), "function "],
		[fn("FunctionExpression", true, false), "async function "],
		[fn("FunctionExpression", false, true), "function* "],
		[fn("FunctionDeclaration", true, true), "async function* "]
	])("writes %o as %j", (node, keywords) => {
		expect.assertions(1);

		expect(functionKeywords(node)).toBe(keywords);
	});
});
