import { describe, expect, it } from "vitest";

import { importDeclaration } from "../testing/import-declaration";
import { importDefaultSpecifier } from "../testing/import-default-specifier";
import { importSpecifier } from "../testing/import-specifier";
import { defaultSpecifier } from "./default-specifier";

describe(defaultSpecifier, () => {
	it("returns the default specifier", () => {
		expect.assertions(1);

		const specifier = importDefaultSpecifier();

		expect(defaultSpecifier(importDeclaration(specifier, importSpecifier("A")))).toBe(specifier);
	});

	it("returns null without a default import", () => {
		expect.assertions(1);

		expect(defaultSpecifier(importDeclaration(importSpecifier("A")))).toBeNull();
	});
});
