import { callExpression, identifier, memberExpression, propertyDefinition } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isSignal } from "./is-signal";

function initializedBy(value: ESTree.Expression): ESTree.PropertyDefinition {
	return propertyDefinition(identifier("count"), { value });
}

const signalCall = callExpression(identifier("signal"), [identifier("initial")]);

describe(isSignal, () => {
	it("recognizes signal()", () => {
		expect.assertions(1);

		expect(isSignal(initializedBy(signalCall))).toBe(true);
	});

	it.each([
		["a field without a value", propertyDefinition(identifier("count"))],
		["another function", initializedBy(callExpression(identifier("linkedSignal")))],
		["an access on the result", initializedBy(memberExpression(signalCall, identifier("asReadonly")))],
		[
			"a call through a namespace",
			initializedBy(callExpression(memberExpression(identifier("core"), identifier("signal"))))
		]
	])("rejects %s", (_case, field) => {
		expect.assertions(1);

		expect(isSignal(field)).toBe(false);
	});
});
