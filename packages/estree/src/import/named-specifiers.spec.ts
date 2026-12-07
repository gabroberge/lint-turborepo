import { describe, expect, it } from "vitest";

import { importDeclaration } from "../testing/import-declaration";
import { importDefaultSpecifier } from "../testing/import-default-specifier";
import { importNamespaceSpecifier } from "../testing/import-namespace-specifier";
import { importSpecifier } from "../testing/import-specifier";
import { namedSpecifiers } from "./named-specifiers";

describe(namedSpecifiers, () => {
	it("keeps only the specifiers in braces", () => {
		expect.assertions(1);

		const a = importSpecifier("A");
		const b = importSpecifier("B", "type");

		expect(namedSpecifiers(importDeclaration(importDefaultSpecifier(), a, b))).toStrictEqual([a, b]);
	});

	it("returns nothing for a namespace import", () => {
		expect.assertions(1);

		expect(namedSpecifiers(importDeclaration(importNamespaceSpecifier()))).toStrictEqual([]);
	});
});
