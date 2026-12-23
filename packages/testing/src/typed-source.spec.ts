import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { lines } from "./lines";
import { typedSource } from "./typed-source";

const fileName = fileURLToPath(new URL("../fixtures/typed-source/typed.ts", import.meta.url));

describe(typedSource, () => {
	describe("a declaration of the source", () => {
		const { checker, typeOf } = typedSource(
			lines(
				"export const count = 1 as number;",
				"export class Box { size = 2; }",
				"export function area(): number { return 0; }",
				"export interface Shape { sides: number }",
				"export type Label = string;"
			),
			fileName
		);

		it.each([
			["a variable", "count", "number"],
			["a class, as its instance type", "Box", "Box"],
			["a function", "area", "() => number"],
			["an interface", "Shape", "Shape"],
			["a type alias", "Label", "string"]
		])("types %s", (_name, declaration, type) => {
			expect.assertions(1);

			expect(checker.typeToString(typeOf(declaration))).toBe(type);
		});

		it("throws for a name the source does not declare", () => {
			expect.assertions(1);

			expect(() => typeOf("missing")).toThrow("No top-level declaration named missing");
		});
	});

	describe("the nodes of the source", () => {
		const { declarationOf, initializerOf, program } = typedSource(
			lines("export class Box { size = 2; }", "export const count = 1 + 1;"),
			fileName
		);

		it("gives a top-level declaration by name", () => {
			expect.assertions(1);

			expect(declarationOf("Box").getText()).toBe("export class Box { size = 2; }");
		});

		it("gives the initializer of a top-level variable", () => {
			expect.assertions(1);

			expect(initializerOf("count").getText()).toBe("1 + 1");
		});

		it("throws for the initializer of a declaration that is not a variable", () => {
			expect.assertions(1);

			expect(() => initializerOf("Box")).toThrow("Box is not a variable with an initializer");
		});

		it("gives the program that holds the source", () => {
			expect.assertions(1);

			expect(program.getSourceFile(fileName)).toBe(declarationOf("Box").getSourceFile());
		});
	});

	describe("compiler options", () => {
		it("includes the DOM library by default", () => {
			expect.assertions(1);

			const { checker, typeOf } = typedSource("export const box = document.createElement('input');", fileName);

			expect(checker.typeToString(typeOf("box"))).toBe("HTMLInputElement");
		});

		it("applies the given options", () => {
			expect.assertions(1);

			const { checker, typeOf } = typedSource("export const box = document.createElement('input');", fileName, {
				lib: ["lib.es2023.d.ts"]
			});

			expect(checker.typeToString(typeOf("box"))).toBe("any");
		});
	});

	it("resolves imports from the directory of the file", () => {
		expect.assertions(1);

		const { checker, typeOf } = typedSource(
			lines('import type { Shape } from "./shape";', "export const square: Shape = { sides: 4 };"),
			fileName
		);

		expect(checker.typeToString(typeOf("square"))).toBe("Shape");
	});
});
