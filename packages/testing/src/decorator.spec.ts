import { describe, expect, it } from "vitest";

import { callExpression } from "./call-expression";
import { decorator } from "./decorator";
import { identifier } from "./identifier";

describe(decorator, () => {
	it("builds a decorator around the expression", () => {
		expect.assertions(1);

		const expression = callExpression(identifier("Component"));

		expect(decorator(expression)).toStrictEqual({ expression, type: "Decorator" });
	});
});
