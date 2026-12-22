import { describe, expect, it } from "vitest";

import { angularProjectCompiler } from "./angular-project-compiler";
import { angularCompiler } from "./compiler/angular-compiler";
import { workspaceFixture } from "./testing/workspace-fixture";

describe("angularProjectCompiler", () => {
	describe("typescript", () => {
		it("gives the TypeScript Angular's compiler is loaded with", () => {
			expect.assertions(1);

			expect(angularProjectCompiler.typescript()).toBe(angularCompiler().ts);
		});
	});

	describe("readConfiguration", () => {
		it("reads the Angular compiler options of the tsconfig file", () => {
			expect.assertions(1);

			const configuration = angularProjectCompiler.readConfiguration(`${workspaceFixture}/tsconfig.app.json`);

			expect(configuration.options.strictInjectionParameters).toBe(true);
		});
	});
});
