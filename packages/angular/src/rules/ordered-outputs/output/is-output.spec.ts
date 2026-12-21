import { callExpression, identifier, memberExpression, propertyDefinition } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isOutput } from "./is-output";

function initializedBy(value: ESTree.Expression): ESTree.PropertyDefinition {
	return propertyDefinition(identifier("changed"), { value });
}

describe(isOutput, () => {
	it.each(["output", "outputFromObservable"])("recognizes %s()", (name) => {
		expect.assertions(1);

		expect(isOutput(initializedBy(callExpression(identifier(name))))).toBe(true);
	});

	it.each([
		["a field without a value", propertyDefinition(identifier("changed"))],
		["another function", initializedBy(callExpression(identifier("input")))],
		[
			"an access on the result",
			initializedBy(memberExpression(callExpression(identifier("output")), identifier("emit")))
		],
		[
			"a call through a namespace",
			initializedBy(callExpression(memberExpression(identifier("core"), identifier("output"))))
		]
	])("rejects %s", (_case, field) => {
		expect.assertions(1);

		expect(isOutput(field)).toBe(false);
	});
});
