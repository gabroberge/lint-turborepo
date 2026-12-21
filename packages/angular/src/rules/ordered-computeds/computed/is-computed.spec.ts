import {
	arrowFunctionExpression,
	callExpression,
	identifier,
	memberExpression,
	propertyDefinition
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isComputed } from "./is-computed";

function initializedBy(value: ESTree.Expression): ESTree.PropertyDefinition {
	return propertyDefinition(identifier("total"), { value });
}

const computedCall = callExpression(identifier("computed"), [arrowFunctionExpression(identifier("value"))]);

describe(isComputed, () => {
	it("recognizes computed()", () => {
		expect.assertions(1);

		expect(isComputed(initializedBy(computedCall))).toBe(true);
	});

	it.each([
		["a field without a value", propertyDefinition(identifier("total"))],
		["another function", initializedBy(callExpression(identifier("signal")))],
		["an access on the result", initializedBy(memberExpression(computedCall, identifier("name")))],
		[
			"a call through a namespace",
			initializedBy(callExpression(memberExpression(identifier("core"), identifier("computed"))))
		]
	])("rejects %s", (_case, field) => {
		expect.assertions(1);

		expect(isComputed(field)).toBe(false);
	});
});
