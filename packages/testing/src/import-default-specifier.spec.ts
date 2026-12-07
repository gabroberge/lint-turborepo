import { describe, expect, it } from "vitest";

import { importDefaultSpecifier } from "./import-default-specifier";

describe(importDefaultSpecifier, () => {
	it("builds a default specifier", () => {
		expect.assertions(1);

		expect(importDefaultSpecifier()).toStrictEqual({ type: "ImportDefaultSpecifier" });
	});
});
