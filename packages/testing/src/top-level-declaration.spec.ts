import ts from "typescript";
import { describe, expect, it } from "vitest";

import { topLevelDeclaration } from "./top-level-declaration";

const sourceFile = ts.createSourceFile(
	"fixture.ts",
	"function nested() { const inner = 1; }\nconst count = 1;\nclass Box {}",
	ts.ScriptTarget.Latest,
	true
);

describe(topLevelDeclaration, () => {
	it.each([
		["a variable", "count", "count = 1"],
		["a class", "Box", "class Box {}"]
	])("finds %s", (_name, name, text) => {
		expect.assertions(1);

		expect(topLevelDeclaration(sourceFile, name).getText()).toBe(text);
	});

	it("throws for a name declared only in a nested scope", () => {
		expect.assertions(1);

		expect(() => topLevelDeclaration(sourceFile, "inner")).toThrow("No top-level declaration named inner");
	});
});
