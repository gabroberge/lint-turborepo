import { describe, expect, it } from "vitest";

import { booleanLiteral } from "./boolean-literal";

describe(booleanLiteral, () => {
	it("builds a boolean literal", () => {
		expect.assertions(1);

		expect(booleanLiteral(false)).toStrictEqual({ type: "Literal", value: false });
	});
});
