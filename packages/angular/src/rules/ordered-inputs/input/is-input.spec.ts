import { callExpression, identifier, memberExpression, propertyDefinition } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isInput } from "./is-input";

function initializedBy(value: ESTree.Expression): ESTree.PropertyDefinition {
	return propertyDefinition(identifier("value"), { value });
}

function required(name: string): ESTree.MemberExpression {
	return memberExpression(identifier(name), identifier("required"));
}

describe(isInput, () => {
	it.each(["input", "model"])("recognizes %s()", (name) => {
		expect.assertions(1);

		expect(isInput(initializedBy(callExpression(identifier(name))))).toBe(true);
	});

	it.each(["input", "model"])("recognizes %s.required()", (name) => {
		expect.assertions(1);

		expect(isInput(initializedBy(callExpression(required(name))))).toBe(true);
	});

	it.each([
		["a field without a value", propertyDefinition(identifier("value"))],
		["another function", initializedBy(callExpression(identifier("output")))],
		[
			"an access on the result",
			initializedBy(memberExpression(callExpression(identifier("input")), identifier("x")))
		],
		[
			"another member of input",
			initializedBy(callExpression(memberExpression(identifier("input"), identifier("x"))))
		],
		["a required call on another object", initializedBy(callExpression(required("signal")))],
		[
			"a computed required",
			initializedBy(
				callExpression(memberExpression(identifier("input"), identifier("required"), { computed: true }))
			)
		],
		[
			"a call through a namespace",
			initializedBy(callExpression(memberExpression(identifier("core"), identifier("input"))))
		]
	])("rejects %s", (_case, field) => {
		expect.assertions(1);

		expect(isInput(field)).toBe(false);
	});
});
