import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { property } from "./property";

describe(property, () => {
	it("builds a plain key: value property by default", () => {
		expect.assertions(1);

		const key = identifier("a");
		const value = identifier("value");

		expect(property(key, value)).toStrictEqual({
			computed: false,
			key,
			kind: "init",
			method: false,
			shorthand: false,
			type: "Property",
			value
		});
	});

	it("applies the overrides", () => {
		expect.assertions(1);

		expect(property(identifier("a"), identifier("value"), { computed: true, kind: "get" })).toMatchObject({
			computed: true,
			kind: "get"
		});
	});
});
