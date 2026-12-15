import { describe, expect, it } from "vitest";

import type { UserError } from "../error";
import { assertValidConfig } from "./assert-valid-config";

describe(assertValidConfig, () => {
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

		expect(() => {
			assertValidConfig(userConfig);
		}).toThrow(expect.objectContaining({ code }) as UserError);
	});

	it.each([
		["autoTagging off with the deprecated tagging", { autoTagging: false, tagging: {} }],
		["entryPoints with an empty entryFile", { entryFile: "", entryPoints: { a: "a.ts" } }]
	])("accepts %s", (_, userConfig) => {
		expect.assertions(1);

		expect(() => {
			assertValidConfig(userConfig);
		}).not.toThrow();
	});
});
