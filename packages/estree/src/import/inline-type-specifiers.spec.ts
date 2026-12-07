import { importDeclaration, importDefaultSpecifier, importSpecifier } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { inlineTypeSpecifiers } from "./inline-type-specifiers";

describe(inlineTypeSpecifiers, () => {
	it("keeps the specifiers marked with an inline type", () => {
		expect.assertions(1);

		const typeA = importSpecifier("A", { importKind: "type" });
		const typeC = importSpecifier("C", { importKind: "type" });

		expect(
			inlineTypeSpecifiers(importDeclaration([importDefaultSpecifier(), typeA, importSpecifier("B"), typeC]))
		).toStrictEqual([typeA, typeC]);
	});
});
