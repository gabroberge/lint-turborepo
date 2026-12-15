import { describe, expect, it } from "vitest";

import { placeholderNames } from "./placeholder-names";

describe(placeholderNames, () => {
	it("returns the placeholder names in order", () => {
		expect.assertions(1);

		expect(placeholderNames("src/<domain>/feat-<name>")).toStrictEqual(["domain", "name"]);
	});

	it("returns nothing for a literal matcher", () => {
		expect.assertions(1);

		expect(placeholderNames("src/shared")).toStrictEqual([]);
	});
});
