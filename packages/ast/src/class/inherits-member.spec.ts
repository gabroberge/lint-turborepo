import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { inheritsMember } from "./inherits-member";

const { checker, typeOf } = typed(
	lines(
		"// @ts-expect-error The base cannot be resolved.",
		'import { Missing } from "./missing";',
		"interface Init { init(): void }",
		"interface Named { name: string }",
		"class Root { rooted = 1; }",
		"class Base extends Root { shared(): void {} }",
		"export class Derived extends Base implements Init, Named {",
		'	name = "";',
		"	init(): void {}",
		"	shared(): void {}",
		"	rooted = 2;",
		"	own = 1;",
		"}",
		"export class Unresolved extends Missing { own = 1; }",
		"export class Alone { own = 1; }"
	)
);

/** Whether the class exported as `className` inherits a member named `name`. */
function inherits(className: string, name: string): boolean {
	const declaration = typeOf(className).symbol.valueDeclaration;
	if (declaration === undefined || !ts.isClassDeclaration(declaration)) {
		throw new Error(`${className} is not a class`);
	}

	return inheritsMember(ts, checker, declaration, name);
}

describe(inheritsMember, () => {
	it.each([
		["a method of an implemented interface", "Derived", "init"],
		["a property of an implemented interface", "Derived", "name"],
		["a method of the base class", "Derived", "shared"],
		["a property of a class the base class extends", "Derived", "rooted"],
		["any name, from a base the checker cannot resolve", "Unresolved", "own"]
	])("tells %s", (_name, className, name) => {
		expect.assertions(1);

		expect(inherits(className, name)).toBe(true);
	});

	it.each([
		["a member no base declares", "Derived", "own"],
		["a member of a class without base", "Alone", "own"]
	])("does not tell %s", (_name, className, name) => {
		expect.assertions(1);

		expect(inherits(className, name)).toBe(false);
	});
});
