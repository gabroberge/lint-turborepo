import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { isMutableProperty } from "./is-mutable-property";

const { checker, typeOf } = typed(
	lines(
		"enum Level { Low, High }",
		"interface Settings {",
		"	theme: string;",
		"	readonly locale: string;",
		"	apply(): void;",
		"}",
		"interface Merged { size: number }",
		"interface Merged { readonly size: number }",
		"class Account {",
		'	name = "";',
		"	readonly id = 1;",
		"	static count = 0;",
		"	constructor(public owner: string, public readonly created: number) {}",
		"	get total(): number { return 0; }",
		"	set total(value: number) {}",
		"	close(): void {}",
		"}",
		"export declare const settings: Settings;",
		"export declare const merged: Merged;",
		"export declare const account: Account;",
		"export const accountClass = Account;",
		"export const levels = Level;",
		"export const options = { dense: true, nested: { open: false }, list: [{ id: 1 }] };",
		"export const constants = { dense: true, nested: { open: false }, list: [{ id: 1 }] } as const;",
		"export const checked = ({ dense: true } as const) satisfies { dense: boolean };",
		"const dense = true;",
		"export const shorthand = { dense };",
		"export declare const frozen: Readonly<Settings>;",
		"export declare const texts: string[];",
		"export declare const fixedTexts: readonly string[];"
	)
);

/** Whether the property reached from a declaration by `path` is mutable. */
function isMutable(declaration: string, ...path: string[]): boolean {
	let type = typeOf(declaration);
	let property: ReturnType<typeof checker.getPropertyOfType>;

	for (const name of path) {
		property = checker.getPropertyOfType(type, name);

		if (property === undefined) {
			throw new Error(`${declaration} has no ${path.join(".")}`);
		}

		type = checker.getTypeOfSymbol(property);
	}

	if (property === undefined) {
		throw new Error("No path was given");
	}

	return isMutableProperty(ts, property);
}

describe(isMutableProperty, () => {
	it.each([
		["a field of a class", "account", ["name"]],
		["a static field of a class", "accountClass", ["count"]],
		["a parameter property", "account", ["owner"]],
		["a property of an interface", "settings", ["theme"]],
		["a property of an object literal", "options", ["dense"]],
		["a nested property of an object literal", "options", ["nested", "open"]],
		["a shorthand property of an object literal", "shorthand", ["dense"]],
		["the length of an array", "texts", ["length"]]
	])("tells %s", (_name, declaration, path) => {
		expect.assertions(1);

		expect(isMutable(declaration, ...path)).toBe(true);
	});

	it.each([
		["a readonly field of a class", "account", ["id"]],
		["a readonly parameter property", "account", ["created"]],
		["a readonly property of an interface", "settings", ["locale"]],
		["a property with a readonly declaration among several", "merged", ["size"]],
		["a method of a class", "account", ["close"]],
		["a method of an interface", "settings", ["apply"]],
		["an accessor", "account", ["total"]],
		["an enum member", "levels", ["High"]],
		["a property of a const context", "constants", ["dense"]],
		["a nested property of a const context", "constants", ["nested", "open"]],
		["a property of a const context checked with satisfies", "checked", ["dense"]],
		["the length of a readonly array", "fixedTexts", ["length"]]
	])("does not tell %s", (_name, declaration, path) => {
		expect.assertions(1);

		expect(isMutable(declaration, ...path)).toBe(false);
	});

	it("tells a property that a mapped type makes readonly, whose declaration does not say it", () => {
		expect.assertions(1);

		expect(isMutable("frozen", "theme")).toBe(true);
	});

	it("does not tell a symbol without a declaration", () => {
		expect.assertions(1);

		expect(isMutableProperty(ts, {})).toBe(false);
	});
});
