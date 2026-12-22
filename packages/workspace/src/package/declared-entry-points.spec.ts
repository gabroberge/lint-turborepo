import { describe, expect, it } from "vitest";

import { declaredEntryPoints } from "./declared-entry-points";

describe(declaredEntryPoints, () => {
	describe("a manifest with entry fields", () => {
		it("gives main, module, types and typings once each", () => {
			expect.assertions(1);

			const manifest = {
				main: "./dist/index.js",
				module: "./dist/index.mjs",
				types: "./dist/index.d.ts",
				typings: "./dist/index.d.ts"
			};

			expect(declaredEntryPoints(manifest)).toStrictEqual([
				"./dist/index.js",
				"./dist/index.mjs",
				"./dist/index.d.ts"
			]);
		});
	});

	describe("a manifest with exports", () => {
		it("gives a single target", () => {
			expect.assertions(1);

			expect(declaredEntryPoints({ exports: "./src/index.ts" })).toStrictEqual(["./src/index.ts"]);
		});

		it("gives the targets of every subpath and condition, without those that are not scripts", () => {
			expect.assertions(1);

			const manifest = {
				exports: {
					".": { default: "./dist/index.js", import: { types: "./dist/index.d.mts" } },
					"./package.json": "./package.json",
					"./testing": ["./dist/testing.cjs", null]
				}
			};

			expect(declaredEntryPoints(manifest)).toStrictEqual([
				"./dist/index.js",
				"./dist/index.d.mts",
				"./dist/testing.cjs"
			]);
		});
	});

	describe("a manifest that declares no entry point", () => {
		it("gives nothing", () => {
			expect.assertions(1);

			expect(declaredEntryPoints({ name: "api", private: true })).toStrictEqual([]);
		});
	});

	describe("a manifest whose entry points cannot be listed", () => {
		it("gives null for a pattern", () => {
			expect.assertions(1);

			expect(declaredEntryPoints({ exports: { "./*": "./dist/*.js" } })).toBeNull();
		});

		it.each([null, "text", ["./index.js"]])("gives null for a manifest that is not an object: %j", (manifest) => {
			expect.assertions(1);

			expect(declaredEntryPoints(manifest)).toBeNull();
		});
	});
});
