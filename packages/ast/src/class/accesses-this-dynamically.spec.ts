import ts from "typescript";
import { describe, expect, it } from "vitest";

import { sourceFrom } from "../source/source-from";
import { accessesThisDynamically } from "./accesses-this-dynamically";

/** Whether the code of a method body accesses `this` dynamically. */
function isDynamic(body: string): boolean {
	return accessesThisDynamically(ts, sourceFrom(ts, `class Cart { read(key: string): void { ${body} } }`));
}

describe(accessesThisDynamically, () => {
	it.each([
		["a read by a variable key", "this[key];"],
		["a write by a variable key", "this[key] = 1;"],
		["a read by a template literal with substitutions", "this[`${key}s`];"],
		["a read in a nested function", "const read = () => this[key];"]
	])("tells %s", (_name, body) => {
		expect.assertions(1);

		expect(isDynamic(body)).toBe(true);
	});

	it.each([
		["a read by a string literal", 'this["total"];'],
		["a read by a property access", "this.total;"],
		["a read by a variable key on another object", "other[key];"]
	])("does not tell %s", (_name, body) => {
		expect.assertions(1);

		expect(isDynamic(body)).toBe(false);
	});
});
