import {
	arrayExpression,
	bigIntLiteral,
	booleanLiteral,
	callExpression,
	identifier,
	nullLiteral,
	numericLiteral,
	objectExpression,
	property,
	regExpLiteral,
	spreadElement,
	stringLiteral,
	unaryExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { parenthesized } from "../testing/parenthesized";
import { template } from "../testing/template";
import { staticValueKey } from "./static-value-key";

describe(staticValueKey, () => {
	describe("when two expressions spell the same value", () => {
		it.each([
			["the same string", stringLiteral("a"), stringLiteral("a")],
			["a string and a static template", stringLiteral("a"), template("a", "a")],
			["1 and 1.0", numericLiteral(1), numericLiteral(1.0)],
			[
				"the same negative number",
				unaryExpression("-", numericLiteral(1)),
				unaryExpression("-", numericLiteral(1))
			],
			["-0 and -0", unaryExpression("-", numericLiteral(0)), unaryExpression("-", numericLiteral(0))],
			["the same bigint", bigIntLiteral("1"), bigIntLiteral("1")],
			["true and true", booleanLiteral(true), booleanLiteral(true)],
			["null and null", nullLiteral(), nullLiteral()],
			["undefined and undefined", identifier("undefined"), identifier("undefined")],
			["a value and the same value in parentheses", numericLiteral(1), parenthesized(numericLiteral(1))],
			[
				"nested arrays",
				arrayExpression([numericLiteral(1), arrayExpression([stringLiteral("a"), nullLiteral()])]),
				arrayExpression([numericLiteral(1), arrayExpression([stringLiteral("a"), nullLiteral()])])
			],
			[
				"an identifier key and a string key",
				objectExpression([property(identifier("a"), numericLiteral(1))]),
				objectExpression([property(stringLiteral("a"), numericLiteral(1))])
			],
			[
				"nested objects",
				objectExpression([
					property(
						identifier("user"),
						objectExpression([property(identifier("roles"), arrayExpression([stringLiteral("admin")]))])
					)
				]),
				objectExpression([
					property(
						identifier("user"),
						objectExpression([property(identifier("roles"), arrayExpression([stringLiteral("admin")]))])
					)
				])
			],
			["empty arrays", arrayExpression(), arrayExpression()],
			["empty objects", objectExpression(), objectExpression()]
		])("returns the same key for %s", (_, left, right) => {
			expect.assertions(2);

			const key = staticValueKey(left, true);

			expect(key).not.toBeNull();
			expect(staticValueKey(right, true)).toBe(key);
		});
	});

	describe("when two expressions spell different values", () => {
		it.each([
			["1 and the string 1", numericLiteral(1), stringLiteral("1")],
			["null and undefined", nullLiteral(), identifier("undefined")],
			["the string null and null", stringLiteral("null"), nullLiteral()],
			["the string undefined and undefined", stringLiteral("undefined"), identifier("undefined")],
			["0 and -0", numericLiteral(0), unaryExpression("-", numericLiteral(0))],
			["1 and -1", numericLiteral(1), unaryExpression("-", numericLiteral(1))],
			["a number and a bigint", numericLiteral(1), bigIntLiteral("1")],
			["false and 0", booleanLiteral(false), numericLiteral(0)],
			["a value and an array holding it", numericLiteral(1), arrayExpression([numericLiteral(1)])],
			["an empty array and an empty object", arrayExpression(), objectExpression()],
			[
				"arrays in a different order",
				arrayExpression([numericLiteral(1), numericLiteral(2)]),
				arrayExpression([numericLiteral(2), numericLiteral(1)])
			],
			[
				"a split array and a joined string",
				arrayExpression([stringLiteral("a"), stringLiteral("b")]),
				arrayExpression([stringLiteral("a,b")])
			],
			[
				"object keys in a different order",
				objectExpression([
					property(identifier("a"), numericLiteral(1)),
					property(identifier("b"), numericLiteral(2))
				]),
				objectExpression([
					property(identifier("b"), numericLiteral(2)),
					property(identifier("a"), numericLiteral(1))
				])
			],
			[
				"objects with a different value",
				objectExpression([property(identifier("a"), numericLiteral(1))]),
				objectExpression([property(identifier("a"), numericLiteral(2))])
			]
		])("returns different keys for %s", (_, left, right) => {
			expect.assertions(1);

			expect(staticValueKey(left, true)).not.toBe(staticValueKey(right, true));
		});
	});

	describe("when the expression is not comparable", () => {
		it.each([
			["an identifier", identifier("value")],
			["NaN", identifier("NaN")],
			["a call", callExpression(identifier("make"))],
			["an interpolated template", template("a", "a", [identifier("b")])],
			["a regular expression", regExpLiteral("a")],
			["a negated string", unaryExpression("-", stringLiteral("1"))],
			["a logical not", unaryExpression("!", numericLiteral(1))],
			["an array with a hole", arrayExpression([numericLiteral(1), null])],
			["an array with a spread", arrayExpression([spreadElement(identifier("rows"))])],
			["an array holding an identifier", arrayExpression([identifier("value")])],
			["an object with a spread", objectExpression([spreadElement(identifier("base"))])],
			[
				"an object with a computed key",
				objectExpression([property(stringLiteral("a"), numericLiteral(1), { computed: true })])
			],
			["an object with a numeric key", objectExpression([property(numericLiteral(1), stringLiteral("a"))])],
			[
				"an object with a method",
				objectExpression([property(identifier("run"), numericLiteral(1), { method: true })])
			],
			[
				"an object with a getter",
				objectExpression([property(identifier("a"), numericLiteral(1), { kind: "get" })])
			],
			["an object holding an identifier", objectExpression([property(identifier("a"), identifier("value"))])]
		])("returns null for %s", (_, expression) => {
			expect.assertions(1);

			expect(staticValueKey(expression, true)).toBeNull();
		});
	});

	describe("when undefined is not the global value", () => {
		it("returns null for undefined", () => {
			expect.assertions(1);

			expect(staticValueKey(identifier("undefined"), false)).toBeNull();
		});

		it("returns null for a value holding undefined", () => {
			expect.assertions(1);

			const value = arrayExpression([objectExpression([property(identifier("a"), identifier("undefined"))])]);

			expect(staticValueKey(value, false)).toBeNull();
		});

		it("still returns a key for a value without undefined", () => {
			expect.assertions(1);

			const value = arrayExpression([numericLiteral(1)]);

			expect(staticValueKey(value, false)).toBe(staticValueKey(value, true));
		});
	});
});
