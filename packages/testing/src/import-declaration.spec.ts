import { describe, expect, it } from "vitest";

import { importDeclaration } from "./import-declaration";
import { importSpecifier } from "./import-specifier";

describe(importDeclaration, () => {
	it("builds a declaration without specifiers by default", () => {
		expect.assertions(1);

		expect(importDeclaration()).toStrictEqual({ specifiers: [], type: "ImportDeclaration" });
	});

	it("keeps the specifiers", () => {
		expect.assertions(1);

		const specifier = importSpecifier("Injectable");

		expect(importDeclaration([specifier]).specifiers).toStrictEqual([specifier]);
	});
});
