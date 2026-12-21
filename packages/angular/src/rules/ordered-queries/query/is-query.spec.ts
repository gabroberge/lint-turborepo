import { callExpression, identifier, memberExpression, propertyDefinition } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isQuery } from "./is-query";

function initializedBy(value: ESTree.Expression): ESTree.PropertyDefinition {
	return propertyDefinition(identifier("query"), { value });
}

function required(name: string): ESTree.MemberExpression {
	return memberExpression(identifier(name), identifier("required"));
}

describe(isQuery, () => {
	it.each(["contentChild", "contentChildren", "viewChild", "viewChildren"])("recognizes %s()", (name) => {
		expect.assertions(1);

		expect(isQuery(initializedBy(callExpression(identifier(name))))).toBe(true);
	});

	it.each(["contentChild", "viewChild"])("recognizes %s.required()", (name) => {
		expect.assertions(1);

		expect(isQuery(initializedBy(callExpression(required(name))))).toBe(true);
	});

	it.each([
		["a field without a value", propertyDefinition(identifier("query"))],
		["another function", initializedBy(callExpression(identifier("input")))],
		["a required form of a list query", initializedBy(callExpression(required("viewChildren")))],
		[
			"an access on the result",
			initializedBy(memberExpression(callExpression(identifier("viewChild")), identifier("name")))
		],
		[
			"a call through a namespace",
			initializedBy(callExpression(memberExpression(identifier("core"), identifier("viewChild"))))
		]
	])("rejects %s", (_case, field) => {
		expect.assertions(1);

		expect(isQuery(field)).toBe(false);
	});
});
