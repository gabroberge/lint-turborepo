import {
	arrayExpression,
	expressionStatement,
	identifier,
	objectExpression,
	parenthesizedExpression,
	property,
	spreadElement,
	stringLiteral,
	tsAsExpression,
	unsetRootParent,
	withParents
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { arrayPropertyKey } from "./array-property-key";

/** Links `value` as the value of the property `key` of an object. */
function underKey(key: ESTree.PropertyKey, value: ESTree.Expression, overrides?: Partial<ESTree.ObjectProperty>): void {
	withParents(objectExpression([property(key, value, overrides)]));
}

describe(arrayPropertyKey, () => {
	describe("when the node is an element of the array of a property", () => {
		it("returns an identifier key", () => {
			expect.assertions(1);

			const element = identifier("OrdersModule");
			underKey(identifier("imports"), arrayExpression([identifier("UsersModule"), element]));

			expect(arrayPropertyKey(element)).toBe("imports");
		});

		it("returns a string key", () => {
			expect.assertions(1);

			const element = identifier("OrdersModule");
			underKey(stringLiteral("imports"), arrayExpression([element]));

			expect(arrayPropertyKey(element)).toBe("imports");
		});

		it("crosses the wrappers of the element", () => {
			expect.assertions(1);

			const element = identifier("OrdersModule");
			underKey(identifier("imports"), arrayExpression([tsAsExpression(parenthesizedExpression(element))]));

			expect(arrayPropertyKey(element)).toBe("imports");
		});

		it("crosses the wrappers of the array", () => {
			expect.assertions(1);

			const element = identifier("OrdersModule");
			underKey(identifier("imports"), tsAsExpression(arrayExpression([element])));

			expect(arrayPropertyKey(element)).toBe("imports");
		});
	});

	describe("when the node sits anywhere else", () => {
		it("returns null for the value of a property", () => {
			expect.assertions(1);

			const value = identifier("OrdersModule");
			underKey(identifier("module"), value);

			expect(arrayPropertyKey(value)).toBeNull();
		});

		it("returns null for an element of an array that is not a property value", () => {
			expect.assertions(1);

			const element = identifier("OrdersModule");
			withParents(expressionStatement(arrayExpression([element])));

			expect(arrayPropertyKey(element)).toBeNull();
		});

		it("returns null for an element of a nested array", () => {
			expect.assertions(1);

			const element = identifier("OrdersModule");
			underKey(identifier("imports"), arrayExpression([arrayExpression([element])]));

			expect(arrayPropertyKey(element)).toBeNull();
		});

		it("returns null for the argument of a spread element", () => {
			expect.assertions(1);

			const spread = identifier("sharedImports");
			underKey(identifier("imports"), arrayExpression([spreadElement(spread)]));

			expect(arrayPropertyKey(spread)).toBeNull();
		});

		it("returns null under a computed key", () => {
			expect.assertions(1);

			const element = identifier("OrdersModule");
			underKey(identifier("imports"), arrayExpression([element]), { computed: true });

			expect(arrayPropertyKey(element)).toBeNull();
		});

		it("returns null for a node without a parent", () => {
			expect.assertions(1);

			expect(arrayPropertyKey(withParents(identifier("OrdersModule")))).toBeNull();
		});

		it("returns null for a wrapped root whose parent is undefined", () => {
			expect.assertions(1);

			const element = identifier("OrdersModule");
			withParents(parenthesizedExpression(element));

			expect(arrayPropertyKey(unsetRootParent(element))).toBeNull();
		});
	});
});
