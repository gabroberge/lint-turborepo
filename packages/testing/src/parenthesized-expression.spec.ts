import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { parenthesizedExpression } from "./parenthesized-expression";

describe(parenthesizedExpression, () => {
	it("wraps the expression", () => {
		expect.assertions(1);

		const expression = identifier("value");

		expect(parenthesizedExpression(expression)).toStrictEqual({ expression, type: "ParenthesizedExpression" });
	});
});
