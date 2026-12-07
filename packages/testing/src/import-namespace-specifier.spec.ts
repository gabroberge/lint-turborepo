import { describe, expect, it } from "vitest";

import { identifier } from "./identifier";
import { importNamespaceSpecifier } from "./import-namespace-specifier";

describe(importNamespaceSpecifier, () => {
	it("builds a namespace specifier", () => {
		expect.assertions(1);

		expect(importNamespaceSpecifier()).toStrictEqual({ type: "ImportNamespaceSpecifier" });
	});

	it("applies the local binding", () => {
		expect.assertions(1);

		const local = identifier("nest");

		expect(importNamespaceSpecifier({ local }).local).toBe(local);
	});
});
