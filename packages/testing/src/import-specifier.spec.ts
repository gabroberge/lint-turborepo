import { describe, expect, it } from "vitest";

import { importSpecifier } from "./import-specifier";

describe(importSpecifier, () => {
	it("builds a value import by default", () => {
		expect.assertions(1);

		expect(importSpecifier("Injectable")).toStrictEqual({
			imported: { name: "Injectable" },
			importKind: "value",
			type: "ImportSpecifier"
		});
	});

	it("builds a type import", () => {
		expect.assertions(1);

		expect(importSpecifier("Provider", "type").importKind).toBe("type");
	});
});
