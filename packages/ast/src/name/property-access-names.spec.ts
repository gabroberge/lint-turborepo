import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { sourceFrom } from "../source/source-from";
import { propertyAccessNames } from "./property-access-names";

/** The texts of the names that the property accesses of `code` read or write. */
function accessedNames(code: string): string[] {
	return propertyAccessNames(ts, sourceFrom(ts, code)).map((name) => name.text);
}

describe(propertyAccessNames, () => {
	it.each([
		["a property access", "cart.total;", ["total"]],
		["an optional property access", "cart?.total;", ["total"]],
		["an element access with a string literal", 'cart["total"];', ["total"]],
		["an element access with a template literal without substitution", "cart[`total`];", ["total"]],
		["a write", "cart.total = 1;", ["total"]],
		["a private name", "this.#count;", ["#count"]]
	])("gives the name of %s", (_name, code, names) => {
		expect.assertions(1);

		expect(accessedNames(code)).toStrictEqual(names);
	});

	it("gives the names of a chain, from the outermost access", () => {
		expect.assertions(1);

		expect(accessedNames("cart.items.length;")).toStrictEqual(["length", "items"]);
	});

	it("gives the names of nested code", () => {
		expect.assertions(1);

		const code = lines("class Cart {", "	checkout(): void {", "		this.items.clear();", "	}", "}");

		expect(accessedNames(code)).toStrictEqual(["clear", "items"]);
	});

	it.each([
		["an element access with a computed key", "cart[key];"],
		["an element access with a number", "items[0];"],
		["a plain identifier", "total;"]
	])("gives nothing for %s", (_name, code) => {
		expect.assertions(1);

		expect(accessedNames(code)).toStrictEqual([]);
	});
});
