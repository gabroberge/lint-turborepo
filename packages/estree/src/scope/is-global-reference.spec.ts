import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isGlobalReference } from "./is-global-reference";

/** Whether the callee of each call of `code` reads a global, in source order. */
function globalCallees(...code: string[]): boolean[] {
	return visitCode<boolean>(lines(...code), "index.ts", (context, collect) => ({
		CallExpression(node) {
			if (node.callee.type === "Identifier") {
				collect(isGlobalReference(context.sourceCode, node.callee));
			}
		}
	}));
}

describe(isGlobalReference, () => {
	describe("when no declaration of the file binds the name", () => {
		it("returns true for a built-in global", () => {
			expect.assertions(1);

			expect(globalCallees('Symbol("users");')).toStrictEqual([true]);
		});

		it("returns true for a name nothing declares", () => {
			expect.assertions(1);

			expect(globalCallees("createToken();")).toStrictEqual([true]);
		});
	});

	describe("when a declaration of the file binds the name", () => {
		it.each([
			["a function", "function Symbol(description: string): string { return description; }"],
			["a constant", "const Symbol = (description: string): string => description;"],
			["an import", 'import { Symbol } from "./symbol";']
		])("returns false for %s", (_, declaration) => {
			expect.assertions(1);

			expect(globalCallees(declaration, 'Symbol("users");')).toStrictEqual([false]);
		});

		it("returns false inside the scope that declares it only", () => {
			expect.assertions(1);

			const found = globalCallees(
				"function register(Symbol: (description: string) => string): void {",
				'\tSymbol("users");',
				"}",
				'Symbol("users");'
			);

			expect(found).toStrictEqual([false, true]);
		});
	});
});
