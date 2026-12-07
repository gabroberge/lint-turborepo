import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { tsAsExpression } from "./ts-as-expression";

describe(tsAsExpression, () => {
	it("wraps the expression", () => {
		expect.assertions(1);

		const expression = identifier("cases");

		expect(tsAsExpression(expression)).toStrictEqual({ expression, type: "TSAsExpression" });
	});
});
