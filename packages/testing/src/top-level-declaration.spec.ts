import { sourceFrom } from "@gabroberge/typescript-ast";
import { describe, expect, it } from "vitest";

import { topLevelDeclaration } from "./top-level-declaration";

const sourceFile = sourceFrom("function nested() { const inner = 1; }\nconst count = 1;\nclass Box {}");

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
