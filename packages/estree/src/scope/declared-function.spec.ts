import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { declaredFunction } from "./declared-function";

/** For each `name;` statement of `code`, the first line of the function the name refers to. */
function functions(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "index.ts", (context, collect) => ({
		ExpressionStatement(node) {
			if (node.expression.type !== "Identifier") {
				return;
			}

			const declaration = declaredFunction(context.sourceCode, node.expression);
			if (declaration === null) {
				collect(null);

				return;
			}

			collect(context.sourceCode.getText(declaration).split("\n")[0] ?? null);
		}
	}));
}

describe(declaredFunction, () => {
	describe("when the name is bound to a function of the file", () => {
		it("returns a function declared after the name is read", () => {
			expect.assertions(1);

			expect(functions("setup;", "function setup(): void {}")).toStrictEqual(["function setup(): void {}"]);
		});

		it("returns an exported function declaration", () => {
			expect.assertions(1);

			expect(functions("export function setup(): void {}", "setup;")).toStrictEqual([
				"function setup(): void {}"
			]);
		});

		it.each([
			["an arrow function", "const setup = (): void => {};", "(): void => {}"],
			["a function expression", "const setup = function (): void {};", "function (): void {}"],
			["a function under a type assertion", "const setup = ((): void => {}) as Setup;", "(): void => {}"]
		])("returns %s a const is initialized with", (_, declaration, expected) => {
			expect.assertions(1);

			expect(functions(declaration, "setup;")).toStrictEqual([expected]);
		});

		it("returns the function of the nearest scope", () => {
			expect.assertions(1);

			const found = functions(
				"function setup(): void {}",
				"function bootstrap(): void {",
				"\tconst setup = (): number => 1;",
				"\tsetup;",
				"}"
			);

			expect(found).toStrictEqual(["(): number => 1"]);
		});
	});

	describe("when the name is bound to anything else", () => {
		it.each([
			["an import", 'import { setup } from "./setup";'],
			["a let that holds a function", "let setup = (): void => {};"],
			["a const that holds another value", "const setup = build();"],
			["a class", "class setup {}"],
			["an ambient function", "declare function setup(): void;"],
			["an overloaded function", "function setup(): void;\nfunction setup(name?: string): void {}"],
			["nothing", ""]
		])("returns null for %s", (_, declaration) => {
			expect.assertions(1);

			expect(functions(declaration, "setup;")).toStrictEqual([null]);
		});
	});
});
