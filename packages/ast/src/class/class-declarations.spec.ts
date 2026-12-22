import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { sourceFrom } from "../source/source-from";
import { classDeclarations } from "./class-declarations";

/** The names of the class declarations of `code`. */
function classNames(code: string): (string | undefined)[] {
	return classDeclarations(ts, sourceFrom(ts, code)).map((declaration) => declaration.name?.text);
}

describe(classDeclarations, () => {
	it("gives the classes of the file in the order they are written", () => {
		expect.assertions(1);

		expect(classNames("class First {}\nexport class Second {}")).toStrictEqual(["First", "Second"]);
	});

	it("gives a class declared inside a function", () => {
		expect.assertions(1);

		const code = lines("function build(): void {", "	class Inner {}", "}");

		expect(classNames(code)).toStrictEqual(["Inner"]);
	});

	it("gives a default export without a name", () => {
		expect.assertions(1);

		expect(classNames("export default class {}")).toStrictEqual([undefined]);
	});

	it("leaves class expressions, interfaces and functions", () => {
		expect.assertions(1);

		const code = lines("const Expression = class {};", "interface Shape {}", "function build(): void {}");

		expect(classNames(code)).toStrictEqual([]);
	});
});
