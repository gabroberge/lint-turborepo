import { describe, expect, it } from "vitest";

import { importDeclaration } from "../testing/import-declaration";
import { importDefaultSpecifier } from "../testing/import-default-specifier";
import { importSpecifier } from "../testing/import-specifier";
import { inlineTypeSpecifiers } from "./inline-type-specifiers";

describe(inlineTypeSpecifiers, () => {
	it("keeps the specifiers marked with an inline type", () => {
		expect.assertions(1);

		const typeA = importSpecifier("A", "type");
		const typeC = importSpecifier("C", "type");

		expect(
			inlineTypeSpecifiers(importDeclaration(importDefaultSpecifier(), typeA, importSpecifier("B"), typeC))
		).toStrictEqual([typeA, typeC]);
	});
});
