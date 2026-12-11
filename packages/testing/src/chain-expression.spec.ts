import { describe, expect, it } from "vitest";

import { chainExpression } from "./chain-expression";
import { identifier } from "./identifier";
import { memberExpression } from "./member-expression";

describe(chainExpression, () => {
	it("builds a chain around the expression", () => {
		expect.assertions(1);

		const expression = memberExpression(identifier("it"), identifier("skip"), { optional: true });

		expect(chainExpression(expression)).toStrictEqual({ expression, type: "ChainExpression" });
	});
});
