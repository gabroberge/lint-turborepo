import { describe, expect, it } from "vitest";

import { removalFix } from "./removal-fix";

describe(removalFix, () => {
	it("gives a fix for the `!` that ends the span", () => {
		expect.assertions(1);

		expect(removalFix("{{ user! }}", { end: 8, start: 3 })).toBeTypeOf("function");
	});

	it("gives no fix when the span does not end with a `!`", () => {
		expect.assertions(1);

		expect(removalFix("{{ user }}", { end: 7, start: 3 })).toBeUndefined();
	});
});
