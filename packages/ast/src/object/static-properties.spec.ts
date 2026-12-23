import ts from "typescript";
import { describe, expect, it } from "vitest";

import { sourceFrom } from "../source/source-from";
import { staticProperties } from "./static-properties";

/** The keys and the value texts of the static properties of the object literal `code`. */
function properties(code: string): [string, string][] {
	const [statement] = sourceFrom(ts, `const value = ${code};`).statements;
	if (statement === undefined || !ts.isVariableStatement(statement)) {
		throw new Error("properties: expected a variable statement");
	}

	const object = statement.declarationList.declarations[0]?.initializer;
	if (object === undefined || !ts.isObjectLiteralExpression(object)) {
		throw new Error("properties: expected an object literal");
	}

	return staticProperties(ts, object).map((property) => [property.key, property.value.getText()]);
}

describe(staticProperties, () => {
	describe("when a key is static", () => {
		it("gives the properties in order", () => {
			expect.assertions(1);

			expect(properties('{ provide: TOKEN, "useValue": (1) }')).toStrictEqual([
				["provide", "TOKEN"],
				["useValue", "(1)"]
			]);
		});

		it("reads a shorthand property as its name", () => {
			expect.assertions(1);

			expect(properties("{ provide }")).toStrictEqual([["provide", "provide"]]);
		});
	});

	describe("when a member is not a static property", () => {
		it.each([
			["a spread", "{ ...rest, provide: TOKEN }"],
			["a computed key", "{ [key]: 1, provide: TOKEN }"],
			["a numeric key", "{ 1: 1, provide: TOKEN }"],
			["a method", "{ build() {}, provide: TOKEN }"],
			["an accessor", "{ get value() { return 1; }, provide: TOKEN }"]
		])("skips %s", (_, code) => {
			expect.assertions(1);

			expect(properties(code)).toStrictEqual([["provide", "TOKEN"]]);
		});
	});
});
