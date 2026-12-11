import { describe, expect, it } from "vitest";

import { bindingProperty } from "./binding-property";
import { identifier } from "./identifier";

describe(bindingProperty, () => {
	it("builds a plain key: binding property", () => {
		expect.assertions(1);

		const key = identifier("id");
		const value = identifier("userId");

		expect(bindingProperty(key, value)).toStrictEqual({
			computed: false,
			key,
			kind: "init",
			method: false,
			shorthand: false,
			type: "Property",
			value
		});
	});
});
