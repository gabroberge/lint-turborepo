import { describe, expect, it } from "vitest";

import { isSet } from "./is-set";

describe(isSet, () => {
	it("accepts a non-empty string", () => {
		expect.assertions(1);

		expect(isSet("index.ts")).toBe(true);
	});

	it.each([[undefined], [""]])("rejects %j", (value) => {
		expect.assertions(1);

		expect(isSet(value)).toBe(false);
	});
});
