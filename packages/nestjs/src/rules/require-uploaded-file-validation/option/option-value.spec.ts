import { describe, expect, it } from "vitest";

import { probed } from "../testing/probed";
import { optionValue } from "./option-value";

/** The `limits` of the options `options`: the source text of the value, or what stands for it. */
function limits(options: string): string[] {
	return probed([`probe(${options});`], (sourceCode, argument) => {
		const value = optionValue(argument, "limits");
		if (typeof value === "string") {
			return value;
		}

		return sourceCode.getText(value);
	});
}

describe(optionValue, () => {
	describe("when the object sets the key", () => {
		it.each([
			["alone", "{ limits: { fileSize: 1 } }", "{ fileSize: 1 }"],
			["under a quoted key", '{ "limits": max }', "max"],
			["beside a spread", "{ ...defaults, limits: max }", "max"],
			["in a wrapped object", "{ limits: max } as const", "max"],
			["to a wrapped value", "{ limits: max as never }", "max"],
			["twice", "{ limits: first, limits: second }", "second"],
			["with a shorthand property", "{ limits }", "limits"]
		])("returns the value set %s", (_, options, value) => {
			expect.assertions(1);

			expect(limits(options)).toStrictEqual([value]);
		});
	});

	describe("when the options are read in full and do not set the key", () => {
		it.each([
			["an empty object", "{}"],
			["an object with other keys", '{ dest: "uploads" }']
		])("returns absent for %s", (_, options) => {
			expect.assertions(1);

			expect(limits(options)).toStrictEqual(["absent"]);
		});

		it("returns absent without options", () => {
			expect.assertions(1);

			expect(optionValue(undefined, "limits")).toBe("absent");
		});
	});

	describe("when the options cannot be read in full", () => {
		it.each([
			["a variable", "options"],
			["a call", "uploadOptions()"],
			["a spread argument", "...options"],
			["a spread in the object", "{ ...options }"],
			["a computed key", "{ [key]: max }"],
			["a method", "{ limits() {} }"]
		])("returns unknown for %s", (_, options) => {
			expect.assertions(1);

			expect(limits(options)).toStrictEqual(["unknown"]);
		});
	});
});
