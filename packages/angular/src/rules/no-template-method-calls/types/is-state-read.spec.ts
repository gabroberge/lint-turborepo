import { describe, expect, it } from "vitest";

import { hostSource } from "../testing/typed-host";
import { isStateRead } from "./is-state-read";

const { checker, typeOf } = hostSource;

describe(isStateRead, () => {
	it.each([
		["a signal", "title"],
		["a Signal Forms field", "email"]
	])("accepts %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isStateRead(typeOf(declaration), checker)).toBe(true);
	});

	it("rejects a function", () => {
		expect.assertions(1);

		expect(isStateRead(typeOf("format"), checker)).toBe(false);
	});
});
