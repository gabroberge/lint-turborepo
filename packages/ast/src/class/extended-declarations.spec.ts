import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { extendedDeclarations } from "./extended-declarations";

const { checker, typeOf } = typed(
	lines(
		'import { Node as ImportedNode } from "typescript";',
		"// @ts-expect-error The base cannot be resolved.",
		'import { Missing } from "./missing";',
		"class Base<T> { value?: T; }",
		"const Alias = Base;",
		"export class Derived extends Base<string> {}",
		"export class Aliased extends Alias<number> {}",
		"export declare class Imported extends ImportedNode {}",
		"export class Unresolved extends Missing {}",
		"export class Alone {}"
	)
);

/** The names of the classes that the declarations of what the exported class extends declare. */
function extendedNames(className: string): string[] {
	const declaration = typeOf(className).symbol.valueDeclaration;
	if (declaration === undefined || !ts.isClassDeclaration(declaration)) {
		throw new Error(`${className} is not a class`);
	}

	return extendedDeclarations(ts, checker, declaration).map((base) => ts.getNameOfDeclaration(base)?.getText() ?? "");
}

describe(extendedDeclarations, () => {
	it("gives the class the class extends", () => {
		expect.assertions(1);

		expect(extendedNames("Derived")).toStrictEqual(["Base"]);
	});

	it("gives the declarations of an imported base, not its import", () => {
		expect.assertions(1);

		expect(new Set(extendedNames("Imported"))).toStrictEqual(new Set(["Node"]));
	});

	it("gives the variable that a base expression names", () => {
		expect.assertions(1);

		expect(extendedNames("Aliased")).toStrictEqual(["Alias"]);
	});

	it.each([
		["a class without extends", "Alone"],
		["a base the checker cannot resolve", "Unresolved"]
	])("gives nothing for %s", (_name, className) => {
		expect.assertions(1);

		expect(extendedNames(className)).toStrictEqual([]);
	});
});
