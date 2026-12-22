import {
	callExpression,
	decorator,
	identifier,
	memberExpression,
	parenthesizedExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { decoratorName } from "./decorator-name";

describe(decoratorName, () => {
	describe("when the decorator is a name or a member of a namespace", () => {
		it.each([
			["a bare name", identifier("Public")],
			["a call", callExpression(identifier("Public"))],
			["a member of a namespace", memberExpression(identifier("auth"), identifier("Public"))],
			[
				"a call of a member of a namespace",
				callExpression(memberExpression(identifier("auth"), identifier("Public")))
			],
			["a parenthesized call", parenthesizedExpression(callExpression(identifier("Public")))],
			["a call of a parenthesized name", callExpression(parenthesizedExpression(identifier("Public")))]
		])("returns the name of %s", (_, expression) => {
			expect.assertions(1);

			expect(decoratorName(decorator(expression))).toBe("Public");
		});
	});

	describe("when the decorator is anything else", () => {
		it.each([
			["a decorator a call returns", callExpression(callExpression(identifier("Public")))],
			[
				"a deeper member chain",
				memberExpression(memberExpression(identifier("app"), identifier("auth")), identifier("Public"))
			],
			[
				"a computed member",
				callExpression(memberExpression(identifier("auth"), identifier("Public"), { computed: true }))
			]
		])("returns null for %s", (_, expression) => {
			expect.assertions(1);

			expect(decoratorName(decorator(expression))).toBeNull();
		});
	});
});
