import {
	callExpression,
	identifier,
	memberExpression,
	numericLiteral,
	parenthesizedExpression,
	stringLiteral,
	thisExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { sameSafeShape } from "./same-safe-shape";

describe(sameSafeShape, () => {
	it.each([
		["identifiers", identifier("value"), identifier("value")],
		["literals", stringLiteral("a"), stringLiteral("a")],
		["this", thisExpression(), thisExpression()],
		[
			"member reads",
			memberExpression(thisExpression(), identifier("value")),
			memberExpression(thisExpression(), identifier("value"))
		],
		["expressions through parentheses", parenthesizedExpression(identifier("value")), identifier("value")]
	])("should match the same %s", (_kind, left, right) => {
		expect.assertions(1);

		expect(sameSafeShape(left, right)).toBe(true);
	});

	it.each([
		["identifiers", identifier("value"), identifier("other")],
		["literals", numericLiteral(1), numericLiteral(2)],
		[
			"member reads",
			memberExpression(identifier("left"), identifier("value")),
			memberExpression(identifier("right"), identifier("value"))
		],
		["node types", identifier("value"), stringLiteral("value")],
		["calls, which are not safe to compare", callExpression(identifier("read")), callExpression(identifier("read"))]
	])("should not match different %s", (_kind, left, right) => {
		expect.assertions(1);

		expect(sameSafeShape(left, right)).toBe(false);
	});
});
