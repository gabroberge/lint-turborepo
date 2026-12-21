import { describe, expect, it } from "vitest";

import { typescriptParser } from "./typescript-parser";

describe(typescriptParser, () => {
	it("loads typescript-eslint's parser", () => {
		expect.assertions(1);

		expect(typescriptParser().parseForESLint("const a = 1;", {}).ast.type).toBe("Program");
	});

	it("loads it once", () => {
		expect.assertions(1);

		expect(typescriptParser()).toBe(typescriptParser());
	});
});
