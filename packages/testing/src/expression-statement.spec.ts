import { describe, expect, it } from "vitest";

import { expressionStatement } from "./expression-statement";
import { identifier } from "./identifier";

describe(expressionStatement, () => {
	it("builds an expression statement", () => {
		expect.assertions(1);

		const expression = identifier("value");

		expect(expressionStatement(expression)).toStrictEqual({ expression, type: "ExpressionStatement" });
	});
});
