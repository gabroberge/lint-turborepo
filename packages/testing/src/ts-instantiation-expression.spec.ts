import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { tsInstantiationExpression } from "./ts-instantiation-expression";

describe(tsInstantiationExpression, () => {
	it("builds an instantiation without type arguments", () => {
		expect.assertions(1);

		const expression = identifier("Array");

		expect(tsInstantiationExpression(expression)).toStrictEqual({
			expression,
			type: "TSInstantiationExpression",
			typeArguments: { params: [], type: "TSTypeParameterInstantiation" }
		});
	});
});
