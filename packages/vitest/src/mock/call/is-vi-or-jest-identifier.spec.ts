import { identifier } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isViOrJestIdentifier } from "./is-vi-or-jest-identifier";

describe(isViOrJestIdentifier, () => {
	it.each(["vi", "jest"])("should accept %s", (name) => {
		expect.assertions(1);

		expect(isViOrJestIdentifier(identifier(name))).toBe(true);
	});

	it("should reject another identifier", () => {
		expect.assertions(1);

		expect(isViOrJestIdentifier(identifier("vitest"))).toBe(false);
	});
});
