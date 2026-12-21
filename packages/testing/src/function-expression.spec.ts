import { describe, expect, it } from "vitest";

import { blockStatement } from "./block-statement";
import { expressionStatement } from "./expression-statement";
import { functionExpression } from "./function-expression";
import { identifier } from "./identifier";

describe(functionExpression, () => {
	it("builds an anonymous function with no parameters and an empty block body by default", () => {
		expect.assertions(1);

		expect(functionExpression()).toStrictEqual({
			async: false,
			body: { body: [], type: "BlockStatement" },
			expression: false,
			generator: false,
			id: null,
			params: [],
			type: "FunctionExpression"
		});
	});

	it("keeps the given body", () => {
		expect.assertions(1);

		const body = blockStatement([expressionStatement(identifier("value"))]);

		expect(functionExpression(body).body).toBe(body);
	});
});
