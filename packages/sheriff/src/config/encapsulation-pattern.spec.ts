import { describe, expect, it } from "vitest";

import { encapsulationPattern } from "./encapsulation-pattern";

describe(encapsulationPattern, () => {
	it("defaults to internal", () => {
		expect.assertions(1);

		expect(encapsulationPattern({})).toBe("internal");
	});

	it("returns the configured pattern", () => {
		expect.assertions(1);

		const pattern = /^private\//;

		expect(encapsulationPattern({ encapsulationPattern: pattern })).toBe(pattern);
	});

	it("prefers the deprecated folder name when it is set", () => {
		expect.assertions(1);

		expect(
			encapsulationPattern({ encapsulatedFolderNameForBarrelLess: "hidden", encapsulationPattern: "private" })
		).toBe("hidden");
	});

	it("ignores an empty deprecated folder name", () => {
		expect.assertions(1);

		expect(encapsulationPattern({ encapsulatedFolderNameForBarrelLess: "" })).toBe("internal");
	});
});
