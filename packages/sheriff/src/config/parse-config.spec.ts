import { describe, expect, it } from "vitest";

import type { UserError } from "../error";
import { defaultConfiguration } from "./default-configuration";
import { parseConfig } from "./parse-config";

describe(parseConfig, () => {
	describe("minimal config", () => {
		it("merges it over the defaults", () => {
			expect.assertions(1);

			const depRules = { "*": "*" };

			expect(parseConfig({ depRules })).toStrictEqual({ ...defaultConfiguration, depRules });
		});

		it("defaults missing depRules to none", () => {
			expect.assertions(1);

			expect(parseConfig({}).depRules).toStrictEqual({});
		});
	});

	describe("deprecated tagging", () => {
		it("is read as modules", () => {
			expect.assertions(1);

			const tagging = { src: "shared" };

			expect(parseConfig({ tagging }).modules).toBe(tagging);
		});
	});

	describe("options", () => {
		it("keeps every option the rules read", () => {
			expect.assertions(1);

			const modules = { src: "shared" };

			expect(
				parseConfig({
					autoTagging: false,
					barrelFileName: "public-api.ts",
					enableBarrelLess: true,
					encapsulationPattern: "private",
					excludeRoot: true,
					ignoreFileExtensions: ["GQL"],
					modules
				})
			).toStrictEqual({
				autoTagging: false,
				barrelFileName: "public-api.ts",
				depRules: {},
				enableBarrelLess: true,
				encapsulationPattern: "private",
				excludeRoot: true,
				ignoreFileExtensions: ["gql"],
				isConfigFileMissing: false,
				modules
			});
		});
	});

	describe("invalid combinations", () => {
		it.each([
			["tagging and modules", { modules: {}, tagging: {} }, "SH-008"],
			["autoTagging off without modules", { autoTagging: false }, "SH-007"],
			[
				"both encapsulation settings",
				{ encapsulatedFolderNameForBarrelLess: "a", encapsulationPattern: "b" },
				"SH-009"
			],
			["entryFile and entryPoints", { entryFile: "a.ts", entryPoints: { a: "a.ts" } }, "SH-011"],
			["empty entryPoints", { entryPoints: {} }, "SH-012"]
		])("rejects %s", (_, userConfig, code) => {
			expect.assertions(1);

			expect(() => parseConfig(userConfig)).toThrow(expect.objectContaining({ code }) as UserError);
		});

		it("accepts entryPoints with an empty entryFile", () => {
			expect.assertions(1);

			expect(parseConfig({ entryFile: "", entryPoints: { a: "a.ts" } }).isConfigFileMissing).toBe(false);
		});
	});
});
