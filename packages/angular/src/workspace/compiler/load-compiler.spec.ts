import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { loadCompiler } from "./load-compiler";

describe(loadCompiler, () => {
	it("loads Angular's compiler", () => {
		expect.assertions(1);

		expect(loadCompiler(import.meta.url).ngc.NgtscProgram).toBeTypeOf("function");
	});

	it("loads the TypeScript Angular's compiler supports", () => {
		expect.assertions(1);

		expect(loadCompiler(import.meta.url).ts.version).toMatch(/^6\.0\./u);
	});

	it("throws from a module that does not resolve them, saying what to install", () => {
		expect.assertions(1);

		const load = (): unknown =>
			withTemporaryDirectory(tmpdir(), {}, (directory) => loadCompiler(`${directory}/plugin.js`));

		expect(load).toThrow(
			"The typed Angular rules need @angular/compiler-cli and typescript: install them next to @angular/core."
		);
	});
});
