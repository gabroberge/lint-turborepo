import { sourceFrom } from "@gabroberge/typescript-ast";
import type ts from "typescript";
import { describe, expect, it } from "vitest";

import { statementDeclaration } from "./statement-declaration";

/** The first statement of `code`. */
function statementOf(code: string): ts.Statement {
	const [statement] = sourceFrom(code).statements;

	if (statement === undefined) {
		throw new Error(`No statement in ${code}`);
	}

	return statement;
}

describe(statementDeclaration, () => {
	it("finds a declarator of a variable statement", () => {
		expect.assertions(1);

		const statement = statementOf("const a = 1, b = 2;");

		expect(statementDeclaration(statement, "b")?.getText()).toBe("b = 2");
	});

	it.each([
		["a class", "class Box {}"],
		["a function", "function Box() {}"],
		["an interface", "interface Box {}"],
		["a type alias", "type Box = string;"]
	])("finds %s", (_name, code) => {
		expect.assertions(1);

		const statement = statementOf(code);

		expect(statementDeclaration(statement, "Box")).toBe(statement);
	});

	it.each([
		["another name", "const a = 1;"],
		["a statement that declares nothing", "a();"],
		["a destructuring declarator", "const { Box } = shapes;"]
	])("gives nothing for %s", (_name, code) => {
		expect.assertions(1);

		expect(statementDeclaration(statementOf(code), "Box")).toBeUndefined();
	});
});
