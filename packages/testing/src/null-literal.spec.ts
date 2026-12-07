import { describe, expect, it } from "vitest";

import { nullLiteral } from "./null-literal";

describe(nullLiteral, () => {
	it("builds a null literal", () => {
		expect.assertions(1);

		expect(nullLiteral()).toStrictEqual({ type: "Literal", value: null });
	});
});
