import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { constantInitializer } from "./constant-initializer";

/** The source text of the initializer each `path;` statement of `code` reads, in source order. */
function initializers(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "index.ts", (context, collect) => ({
		ExpressionStatement(node) {
			if (node.expression.type !== "Identifier") {
				return;
			}

			const initializer = constantInitializer(context.sourceCode, node.expression);
			if (initializer === null) {
				collect(null);

				return;
			}

			collect(context.sourceCode.getText(initializer));
		}
	}));
}

describe(constantInitializer, () => {
	describe("when the identifier refers to a const declared before it", () => {
		it("returns the initializer", () => {
			expect.assertions(1);

			expect(initializers('const path = "users";', "path;")).toStrictEqual(['"users"']);
		});

		it("returns the initializer of the declarator that binds the name", () => {
			expect.assertions(1);

			expect(initializers('const other = "teams", path = "users";', "path;")).toStrictEqual(['"users"']);
		});

		it("returns the initializer from a nested scope", () => {
			expect.assertions(1);

			const found = initializers('const path = "users";', "function register(): void {", "\tpath;", "}");

			expect(found).toStrictEqual(['"users"']);
		});

		it("returns the initializer of the closest declaration of a shadowed name", () => {
			expect.assertions(1);

			const found = initializers('const path = "users";', "{", '\tconst path = "teams";', "\tpath;", "}");

			expect(found).toStrictEqual(['"teams"']);
		});
	});

	describe("when the const is declared after the identifier", () => {
		it("returns null", () => {
			expect.assertions(1);

			expect(initializers("path;", 'const path = "users";')).toStrictEqual([null]);
		});
	});

	describe("when the identifier does not refer to an initialized const of a plain name", () => {
		it.each([
			["a let", 'let path = "users";'],
			["a var", 'var path = "users";'],
			["a destructured const", 'const { path } = { path: "users" };'],
			["a declared const", "declare const path: string;"],
			["an import", 'import { path } from "./paths";'],
			["a function", "function path(): void {}"],
			["an undeclared name", ""]
		])("returns null for %s", (_, declaration) => {
			expect.assertions(1);

			expect(initializers(declaration, "path;")).toStrictEqual([null]);
		});

		it("returns null for a parameter", () => {
			expect.assertions(1);

			expect(initializers("function register(path: string): void {", "\tpath;", "}")).toStrictEqual([null]);
		});
	});
});
