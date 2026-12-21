import { describe, expect, it } from "vitest";

import { isWithSource } from "./is-with-source";
import { parseBinding } from "./parse-binding";

describe(isWithSource, () => {
	const binding = parseBinding("store", "host.html");

	it("accepts a parsed binding", () => {
		expect.assertions(1);

		expect(isWithSource(binding)).toBe(true);
	});

	it("rejects the expression it holds", () => {
		expect.assertions(1);

		expect(isWithSource(binding.ast)).toBe(false);
	});
});
