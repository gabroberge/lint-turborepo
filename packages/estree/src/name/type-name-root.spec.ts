import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { typeNameRoot } from "./type-name-root";

function qualified(left: ESTree.TSTypeName, right: string): ESTree.TSQualifiedName {
	return { left, right: identifier(right), type: "TSQualifiedName" } as unknown as ESTree.TSQualifiedName;
}

describe(typeNameRoot, () => {
	describe("when the name starts with an identifier", () => {
		it("returns a plain name itself", () => {
			expect.assertions(1);

			const name = identifier("A");

			expect(typeNameRoot(name)).toBe(name);
		});

		it("returns the leftmost identifier of a qualified name", () => {
			expect.assertions(1);

			const root = identifier("a");

			expect(typeNameRoot(qualified(qualified(root, "B"), "C"))).toBe(root);
		});
	});

	describe("when the name starts with `this`", () => {
		it("returns null", () => {
			expect.assertions(1);

			const self = { type: "ThisExpression" } as unknown as ESTree.ThisExpression;

			expect(typeNameRoot(qualified(self, "B"))).toBeNull();
		});
	});
});
