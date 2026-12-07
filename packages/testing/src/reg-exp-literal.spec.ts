import { describe, expect, it } from "vitest";

import { regExpLiteral } from "./reg-exp-literal";

describe(regExpLiteral, () => {
	it("builds a regular expression literal with its pattern and flags", () => {
		expect.assertions(1);

		expect(regExpLiteral("a+", "g")).toStrictEqual({
			regex: { flags: "g", pattern: "a+" },
			type: "Literal",
			value: /a+/g
		});
	});

	it("has no flags by default", () => {
		expect.assertions(1);

		expect(regExpLiteral("a").regex.flags).toBe("");
	});
});
