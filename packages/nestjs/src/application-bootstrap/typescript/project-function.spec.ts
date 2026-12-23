import { describe, expect, it } from "vitest";

import { typedCallsNamed } from "../testing/typed-calls-named";
import { typedFile } from "../testing/typed-file";
import { projectFunction } from "./project-function";

const CODE = [
	'import { forwardRef } from "@nestjs/common";',
	'import { missing } from "./missing";',
	"function setup(): void {}",
	"const configure = (): void => {};",
	"declare function ambient(): void;",
	"function overloaded(): void;",
	"function overloaded(name?: string): void {}",
	"class Setup {}",
	"setup();",
	"configure();",
	"ambient();",
	"overloaded();",
	"forwardRef();",
	"missing();",
	"Setup();",
	"undeclared();"
];

/** The first line of the function the callee of the call `name()` of the code refers to, or `null`. */
function functionOf(name: string): string | null {
	const { reader, sourceFile } = typedFile(...CODE);
	const [call] = typedCallsNamed(sourceFile, name);
	if (call === undefined) {
		throw new Error(`functionOf: the code does not call ${name}()`);
	}

	return projectFunction(reader, call.expression)?.getText().split("\n")[0] ?? null;
}

describe(projectFunction, () => {
	describe("when a file of the project holds the body of the function", () => {
		it.each([
			["a function declaration", "setup", "function setup(): void {}"],
			["an arrow function a const holds", "configure", "(): void => {}"]
		])("gives %s", (_, name, expected) => {
			expect.assertions(1);

			expect(functionOf(name)).toBe(expected);
		});
	});

	describe("when no file of the project holds one function with a body", () => {
		it.each([
			["an ambient function", "ambient"],
			["an overloaded function", "overloaded"],
			["a function of an installed package", "forwardRef"],
			["an import that does not resolve", "missing"],
			["a class", "Setup"],
			["an undeclared name", "undeclared"]
		])("gives null for %s", (_, name) => {
			expect.assertions(1);

			expect(functionOf(name)).toBeNull();
		});
	});
});
