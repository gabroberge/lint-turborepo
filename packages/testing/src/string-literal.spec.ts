import { describe, expect, it } from "vitest";

import { stringLiteral } from "./string-literal";

describe(stringLiteral, () => {
	it("builds a string literal", () => {
		expect.assertions(1);

		expect(stringLiteral("users")).toStrictEqual({ type: "Literal", value: "users" });
	});
});
