import { describe, expect, it } from "vitest";

import { typeText } from "./type-text";
import { hostSource } from "./typed-host";

describe(typeText, () => {
	it("writes a type", () => {
		expect.assertions(1);

		expect(typeText(hostSource.typeOf("format"))).toBe("(value: number) => string");
	});

	it("gives null for no type", () => {
		expect.assertions(1);

		expect(typeText(null)).toBeNull();
	});
});
