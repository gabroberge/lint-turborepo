import { describe, expect, it } from "vitest";

import { angularCompiler } from "./compiler/angular-compiler";
import { typescript } from "./typescript";

describe(typescript, () => {
	it("gives the TypeScript Angular's compiler is loaded with", () => {
		expect.assertions(1);

		expect(typescript()).toBe(angularCompiler().ts);
	});
});
