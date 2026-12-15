import { describe, expect, it } from "vitest";

import { isTagValue } from "./is-tag-value";

describe(isTagValue, () => {
	it.each([
		["a tag", "domain"],
		["a list of tags", ["domain", "type:feature"]],
		["a tag function", (): string => "domain"]
	])("accepts %s", (_, value) => {
		expect.assertions(1);

		expect(isTagValue(value)).toBe(true);
	});

	it("rejects nested matchers", () => {
		expect.assertions(1);

		expect(isTagValue({ data: "data" })).toBe(false);
	});
});
