import { describe, expect, it } from "vitest";

import { numericLiteral } from "./numeric-literal";
import { unaryExpression } from "./unary-expression";

describe(unaryExpression, () => {
	it("builds a prefix unary expression", () => {
		expect.assertions(1);

		const argument = numericLiteral(1);

		expect(unaryExpression("-", argument)).toStrictEqual({
			argument,
			operator: "-",
			prefix: true,
			type: "UnaryExpression"
		});
	});
});
