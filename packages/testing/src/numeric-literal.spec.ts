import { describe, expect, it } from "vitest";

import { numericLiteral } from "./numeric-literal";

describe(numericLiteral, () => {
	it("builds a number literal", () => {
		expect.assertions(1);

		expect(numericLiteral(42)).toStrictEqual({ type: "Literal", value: 42 });
	});
});
