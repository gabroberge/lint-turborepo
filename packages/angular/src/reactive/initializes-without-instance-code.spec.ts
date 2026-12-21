import {
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	expressionStatement,
	functionExpression,
	identifier,
	memberExpression,
	objectExpression,
	property,
	propertyDefinition,
	superNode,
	thisExpression
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { initializesWithoutInstanceCode } from "./initializes-without-instance-code";

function computedOf(...args: ESTree.Argument[]): ESTree.PropertyDefinition {
	return propertyDefinition(identifier("total"), { value: callExpression(identifier("computed"), args) });
}

const readsInstance = arrowFunctionExpression(memberExpression(thisExpression(), identifier("items")));

describe(initializesWithoutInstanceCode, () => {
	it("accepts an inline arrow callback, whatever it reads", () => {
		expect.assertions(1);

		expect(initializesWithoutInstanceCode(computedOf(readsInstance))).toBe(true);
	});

	it("accepts an inline function callback", () => {
		expect.assertions(1);

		expect(initializesWithoutInstanceCode(computedOf(functionExpression()))).toBe(true);
	});

	it("accepts options that do not reach the instance", () => {
		expect.assertions(1);

		const options = objectExpression([property(identifier("equal"), identifier("sameItems"))]);

		expect(initializesWithoutInstanceCode(computedOf(readsInstance, options))).toBe(true);
	});

	it("accepts an option written as a function, whose this is its own", () => {
		expect.assertions(1);

		const equal = functionExpression(blockStatement([expressionStatement(thisExpression())]));
		const options = objectExpression([property(identifier("equal"), equal)]);

		expect(initializesWithoutInstanceCode(computedOf(readsInstance, options))).toBe(true);
	});

	it.each([
		[
			"options that reach super",
			computedOf(
				readsInstance,
				objectExpression([property(identifier("equal"), memberExpression(superNode(), identifier("same")))])
			)
		],
		[
			"options that read a member",
			computedOf(
				readsInstance,
				objectExpression([
					property(
						identifier("debugName"),
						callExpression(memberExpression(thisExpression(), identifier("label")))
					)
				])
			)
		],
		[
			"options that pass the instance",
			computedOf(readsInstance, callExpression(identifier("optionsFor"), [thisExpression()]))
		],
		[
			"a callback that is not written inline",
			computedOf(memberExpression(thisExpression(), identifier("compute")))
		],
		["a callback passed by name", computedOf(identifier("compute"))],
		["a call without a callback", computedOf()],
		["a field that is not a call", propertyDefinition(identifier("total"), { value: identifier("total") })]
	])("rejects %s", (_case, field) => {
		expect.assertions(1);

		expect(initializesWithoutInstanceCode(field)).toBe(false);
	});
});
