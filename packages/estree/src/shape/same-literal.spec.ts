import {
	bigIntLiteral,
	booleanLiteral,
	nullLiteral,
	numericLiteral,
	regExpLiteral,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { sameLiteral } from "./same-literal";

describe(sameLiteral, () => {
	it.each([
		["strings", stringLiteral("a"), stringLiteral("a")],
		["numbers", numericLiteral(1), numericLiteral(1)],
		["booleans", booleanLiteral(true), booleanLiteral(true)],
		["nulls", nullLiteral(), nullLiteral()],
		["bigints", bigIntLiteral("10"), bigIntLiteral("10")],
		["regular expressions", regExpLiteral("a+", "g"), regExpLiteral("a+", "g")]
	])("should match equal %s", (_kind, left, right) => {
		expect.assertions(1);

		expect(sameLiteral(left, right)).toBe(true);
	});

	it.each([
		["strings", stringLiteral("a"), stringLiteral("b")],
		["a string and a number", stringLiteral("1"), numericLiteral(1)],
		["bigints", bigIntLiteral("10"), bigIntLiteral("11")],
		["a bigint and a number", bigIntLiteral("1"), numericLiteral(1)],
		["a number and a bigint", numericLiteral(1), bigIntLiteral("1")],
		["regular expression patterns", regExpLiteral("a+"), regExpLiteral("b+")],
		["regular expression flags", regExpLiteral("a+", "g"), regExpLiteral("a+", "i")],
		["a regular expression and a string", regExpLiteral("a"), stringLiteral("a")],
		["a string and a regular expression", stringLiteral("a"), regExpLiteral("a")]
	])("should not match different %s", (_kind, left, right) => {
		expect.assertions(1);

		expect(sameLiteral(left, right)).toBe(false);
	});
});
