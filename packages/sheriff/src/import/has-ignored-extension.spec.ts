import { describe, expect, it } from "vitest";

import { hasIgnoredExtension } from "./has-ignored-extension";

describe(hasIgnoredExtension, () => {
	it("matches an ignored extension regardless of case", () => {
		expect.assertions(1);

		expect(hasIgnoredExtension("./logo.SVG", ["svg"])).toBe(true);
	});

	it.each([
		["another extension", "./main.ts"],
		["no extension", "./main"]
	])("does not match %s", (_, moduleName) => {
		expect.assertions(1);

		expect(hasIgnoredExtension(moduleName, ["svg"])).toBe(false);
	});
});
