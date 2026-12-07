import {
	importDeclaration,
	importDefaultSpecifier,
	importNamespaceSpecifier,
	importSpecifier
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { namedSpecifiers } from "./named-specifiers";

describe(namedSpecifiers, () => {
	it("keeps only the specifiers in braces", () => {
		expect.assertions(1);

		const a = importSpecifier("A");
		const b = importSpecifier("B", { importKind: "type" });

		expect(namedSpecifiers(importDeclaration([importDefaultSpecifier(), a, b]))).toStrictEqual([a, b]);
	});

	it("returns nothing for a namespace import", () => {
		expect.assertions(1);

		expect(namedSpecifiers(importDeclaration([importNamespaceSpecifier()]))).toStrictEqual([]);
	});
});
