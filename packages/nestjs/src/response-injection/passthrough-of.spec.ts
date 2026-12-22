import { visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { Passthrough } from "./passthrough-of";
import { passthroughOf } from "./passthrough-of";

/** The passthrough of the call `Res(args)`. */
function passthrough(args: string): Passthrough[] {
	return visitCode<Passthrough>(`Res(${args});`, "users.controller.ts", (_, collect) => ({
		CallExpression(node) {
			collect(passthroughOf(node));
		}
	}));
}

describe(passthroughOf, () => {
	describe("when the options set passthrough to true", () => {
		it.each([
			["alone", "{ passthrough: true }"],
			["beside other options", "{ other: 1, passthrough: true }"],
			["under a quoted key", '{ "passthrough": true }'],
			["in a wrapped object", "{ passthrough: true } as const"]
		])("returns on for the property %s", (_, args) => {
			expect.assertions(1);

			expect(passthrough(args)).toStrictEqual(["on"]);
		});
	});

	describe("when the options leave passthrough off", () => {
		it.each([
			["no argument", ""],
			["an empty object", "{}"],
			["an object without the property", "{ other: 1 }"],
			["the property set to false", "{ passthrough: false }"]
		])("returns off for %s", (_, args) => {
			expect.assertions(1);

			expect(passthrough(args)).toStrictEqual(["off"]);
		});
	});

	describe("when the options cannot be read", () => {
		it.each([
			["a variable", "options"],
			["a spread argument", "...options"],
			["a spread in the object", "{ ...options }"],
			["a computed key", "{ [key]: true }"],
			["a variable as the value", "{ passthrough: enabled }"],
			["a shorthand property", "{ passthrough }"],
			["a value that is not a boolean", "{ passthrough: 1 }"]
		])("returns unknown for %s", (_, args) => {
			expect.assertions(1);

			expect(passthrough(args)).toStrictEqual(["unknown"]);
		});
	});
});
