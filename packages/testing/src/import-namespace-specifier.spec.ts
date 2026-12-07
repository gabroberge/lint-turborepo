import { describe, expect, it } from "vitest";

import { importNamespaceSpecifier } from "./import-namespace-specifier";

describe(importNamespaceSpecifier, () => {
	it("builds a namespace specifier", () => {
		expect.assertions(1);

		expect(importNamespaceSpecifier()).toStrictEqual({ type: "ImportNamespaceSpecifier" });
	});
});
