import { describe, expect, it } from "vitest";

import { thisExpression } from "./this-expression";

describe(thisExpression, () => {
	it("builds a this expression", () => {
		expect.assertions(1);

		expect(thisExpression()).toStrictEqual({ type: "ThisExpression" });
	});
});
