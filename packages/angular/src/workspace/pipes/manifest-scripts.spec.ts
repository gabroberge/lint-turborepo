import { describe, expect, it } from "vitest";

import { manifestScripts } from "./manifest-scripts";

describe(manifestScripts, () => {
	it("gives the scripts of main and module", () => {
		expect.assertions(1);

		expect(manifestScripts({ main: "./bundles/library.cjs", module: "./fesm2022/library.mjs" })).toStrictEqual([
			"./bundles/library.cjs",
			"./fesm2022/library.mjs"
		]);
	});

	it("gives the scripts of each entry point of exports, and leaves their types", () => {
		expect.assertions(1);

		const manifest = {
			exports: {
				".": { default: "./fesm2022/library.mjs", types: "./types/library.d.ts" },
				"./testing": { default: "./fesm2022/testing.mjs", types: "./types/testing.d.ts" }
			}
		};

		expect(manifestScripts(manifest)).toStrictEqual(["./fesm2022/library.mjs", "./fesm2022/testing.mjs"]);
	});

	it("leaves a pattern", () => {
		expect.assertions(1);

		expect(manifestScripts({ exports: { "./locales/*": { default: "./locales/*.js" } } })).toStrictEqual([]);
	});

	it.each([
		["a manifest without scripts", { name: "library", version: "1.0.0" }],
		["a manifest that is not an object", null],
		["a value that is not a string", { sideEffects: false }]
	])("gives nothing for %s", (_name, manifest) => {
		expect.assertions(1);

		expect(manifestScripts(manifest)).toStrictEqual([]);
	});
});
