import { describe, expect, it } from "vitest";

import { removalRange } from "./removal-range";

describe(removalRange, () => {
	it("gives the `!` that ends the span", () => {
		expect.assertions(1);

		expect(removalRange("{{ user! }}", { end: 8, start: 3 })).toStrictEqual([7, 8]);
	});

	it("gives nothing when the span does not end with a `!`", () => {
		expect.assertions(1);

		expect(removalRange("{{ user }}", { end: 7, start: 3 })).toBeNull();
	});
});
