import { describe, expect, it } from "vitest";

import { bigIntLiteral } from "./big-int-literal";

describe(bigIntLiteral, () => {
	it("builds a bigint literal with its digits and value", () => {
		expect.assertions(1);

		expect(bigIntLiteral("12")).toStrictEqual({ bigint: "12", type: "Literal", value: 12n });
	});
});
