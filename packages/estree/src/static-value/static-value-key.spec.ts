import { describe, expect, it } from "vitest";

import { array } from "../testing/array";
import { bigintLiteral } from "../testing/bigint-literal";
import { booleanLiteral } from "../testing/boolean-literal";
import { call } from "../testing/call";
import { identifier } from "../testing/identifier";
import { nullLiteral } from "../testing/null-literal";
import { numericLiteral } from "../testing/numeric-literal";
import { object } from "../testing/object";
import { parenthesized } from "../testing/parenthesized";
import { property } from "../testing/property";
import { regexLiteral } from "../testing/regex-literal";
import { spread } from "../testing/spread";
import { stringLiteral } from "../testing/string-literal";
import { template } from "../testing/template";
import { unary } from "../testing/unary";
import { staticValueKey } from "./static-value-key";

describe(staticValueKey, () => {
	describe("when two expressions spell the same value", () => {
		it.each([
			["the same string", stringLiteral("a"), stringLiteral("a")],
			["a string and a static template", stringLiteral("a"), template("a", "a")],
			["1 and 1.0", numericLiteral(1), numericLiteral(1.0)],
			["the same negative number", unary("-", numericLiteral(1)), unary("-", numericLiteral(1))],
			["-0 and -0", unary("-", numericLiteral(0)), unary("-", numericLiteral(0))],
			["the same bigint", bigintLiteral("1"), bigintLiteral("1")],
			["true and true", booleanLiteral(true), booleanLiteral(true)],
			["null and null", nullLiteral(), nullLiteral()],
			["undefined and undefined", identifier("undefined"), identifier("undefined")],
			["a value and the same value in parentheses", numericLiteral(1), parenthesized(numericLiteral(1))],
			[
				"nested arrays",
				array(numericLiteral(1), array(stringLiteral("a"), nullLiteral())),
				array(numericLiteral(1), array(stringLiteral("a"), nullLiteral()))
			],
			[
				"an identifier key and a string key",
				object(property(identifier("a"), numericLiteral(1))),
				object(property(stringLiteral("a"), numericLiteral(1)))
			],
			[
				"nested objects",
				object(
					property(identifier("user"), object(property(identifier("roles"), array(stringLiteral("admin")))))
				),
				object(
					property(identifier("user"), object(property(identifier("roles"), array(stringLiteral("admin")))))
				)
			],
			["empty arrays", array(), array()],
			["empty objects", object(), object()]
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
			["0 and -0", numericLiteral(0), unary("-", numericLiteral(0))],
			["1 and -1", numericLiteral(1), unary("-", numericLiteral(1))],
			["a number and a bigint", numericLiteral(1), bigintLiteral("1")],
			["false and 0", booleanLiteral(false), numericLiteral(0)],
			["a value and an array holding it", numericLiteral(1), array(numericLiteral(1))],
			["an empty array and an empty object", array(), object()],
			[
				"arrays in a different order",
				array(numericLiteral(1), numericLiteral(2)),
				array(numericLiteral(2), numericLiteral(1))
			],
			[
				"a split array and a joined string",
				array(stringLiteral("a"), stringLiteral("b")),
				array(stringLiteral("a,b"))
			],
			[
				"object keys in a different order",
				object(property(identifier("a"), numericLiteral(1)), property(identifier("b"), numericLiteral(2))),
				object(property(identifier("b"), numericLiteral(2)), property(identifier("a"), numericLiteral(1)))
			],
			[
				"objects with a different value",
				object(property(identifier("a"), numericLiteral(1))),
				object(property(identifier("a"), numericLiteral(2)))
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
			["a call", call(identifier("make"))],
			["an interpolated template", template("a", "a", [identifier("b")])],
			["a regular expression", regexLiteral("a")],
			["a negated string", unary("-", stringLiteral("1"))],
			["a logical not", unary("!", numericLiteral(1))],
			["an array with a hole", array(numericLiteral(1), null)],
			["an array with a spread", array(spread(identifier("rows")))],
			["an array holding an identifier", array(identifier("value"))],
			["an object with a spread", object(spread(identifier("base")))],
			[
				"an object with a computed key",
				object(property(stringLiteral("a"), numericLiteral(1), { computed: true }))
			],
			["an object with a numeric key", object(property(numericLiteral(1), stringLiteral("a")))],
			["an object with a method", object(property(identifier("run"), numericLiteral(1), { method: true }))],
			["an object with a getter", object(property(identifier("a"), numericLiteral(1), { kind: "get" }))],
			["an object holding an identifier", object(property(identifier("a"), identifier("value")))]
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

			expect(staticValueKey(array(object(property(identifier("a"), identifier("undefined")))), false)).toBeNull();
		});

		it("still returns a key for a value without undefined", () => {
			expect.assertions(1);

			expect(staticValueKey(array(numericLiteral(1)), false)).toBe(
				staticValueKey(array(numericLiteral(1)), true)
			);
		});
	});
});
