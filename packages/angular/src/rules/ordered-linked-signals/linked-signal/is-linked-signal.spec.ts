import {
	arrowFunctionExpression,
	callExpression,
	identifier,
	memberExpression,
	objectExpression,
	propertyDefinition
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isLinkedSignal } from "./is-linked-signal";

function initializedBy(value: ESTree.Expression): ESTree.PropertyDefinition {
	return propertyDefinition(identifier("selected"), { value });
}

const linkedSignalCall = callExpression(identifier("linkedSignal"), [arrowFunctionExpression(identifier("value"))]);

describe(isLinkedSignal, () => {
	it.each([
		["the callback form", linkedSignalCall],
		["the options form", callExpression(identifier("linkedSignal"), [objectExpression([])])]
	])("recognizes %s", (_form, value) => {
		expect.assertions(1);

		expect(isLinkedSignal(initializedBy(value))).toBe(true);
	});

	it.each([
		["a field without a value", propertyDefinition(identifier("selected"))],
		["another function", initializedBy(callExpression(identifier("signal")))],
		["an access on the result", initializedBy(memberExpression(linkedSignalCall, identifier("set")))],
		[
			"a call through a namespace",
			initializedBy(callExpression(memberExpression(identifier("core"), identifier("linkedSignal"))))
		]
	])("rejects %s", (_case, field) => {
		expect.assertions(1);

		expect(isLinkedSignal(field)).toBe(false);
	});
});
