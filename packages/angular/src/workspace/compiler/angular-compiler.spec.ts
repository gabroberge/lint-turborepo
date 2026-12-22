import { describe, expect, it } from "vitest";

import { angularCompiler } from "./angular-compiler";

describe(angularCompiler, () => {
	it("gives Angular's compiler and its TypeScript as the plugin resolves them", () => {
		expect.assertions(2);

		expect(angularCompiler().ngc.NgtscProgram).toBeTypeOf("function");
		expect(angularCompiler().ts.version).toMatch(/^6\.0\./u);
	});

	it("loads them once", () => {
		expect.assertions(1);

		expect(angularCompiler()).toBe(angularCompiler());
	});
});
