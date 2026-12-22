import { describe, expect, it } from "vitest";

import { compilerCli } from "./compiler-cli";
import { angularCompiler } from "./compiler/angular-compiler";

describe(compilerCli, () => {
	it("gives the Angular compiler the template contexts are made with", () => {
		expect.assertions(1);

		expect(compilerCli()).toBe(angularCompiler().ngc);
	});
});
