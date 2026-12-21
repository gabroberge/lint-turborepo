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
	spreadElement,
	thisExpression
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { optionsInitializeWithoutInstanceCode } from "./options-initialize-without-instance-code";

function linkedSignalOf(...args: ESTree.Argument[]): ESTree.PropertyDefinition {
	return propertyDefinition(identifier("selected"), { value: callExpression(identifier("linkedSignal"), args) });
}

const readsInstance = arrowFunctionExpression(memberExpression(thisExpression(), identifier("items")));
const instanceMember = memberExpression(thisExpression(), identifier("items"));

describe(optionsInitializeWithoutInstanceCode, () => {
	it("accepts options whose functions are inline, whatever they read", () => {
		expect.assertions(1);

		const options = objectExpression([
			property(identifier("source"), readsInstance),
			property(identifier("computation"), functionExpression(), { method: true }),
			property(identifier("equal"), readsInstance)
		]);

		expect(optionsInitializeWithoutInstanceCode(linkedSignalOf(options))).toBe(true);
	});

	it("accepts options that do not reach the instance", () => {
		expect.assertions(1);

		const options = objectExpression([
			property(identifier("source"), readsInstance),
			property(identifier("equal"), identifier("sameItem")),
			spreadElement(identifier("defaults"))
		]);

		expect(optionsInitializeWithoutInstanceCode(linkedSignalOf(options))).toBe(true);
	});

	it("accepts an accessor option, whose this is the options object", () => {
		expect.assertions(1);

		const getter = functionExpression(blockStatement([expressionStatement(thisExpression())]));
		const options = objectExpression([property(identifier("source"), getter, { kind: "get" })]);

		expect(optionsInitializeWithoutInstanceCode(linkedSignalOf(options))).toBe(true);
	});

	it.each([
		[
			"a source passed as a member",
			linkedSignalOf(objectExpression([property(identifier("source"), instanceMember)]))
		],
		[
			"an option that reads the instance",
			linkedSignalOf(
				objectExpression([
					property(identifier("source"), readsInstance),
					property(identifier("debugName"), callExpression(instanceMember))
				])
			)
		],
		[
			"a computed option key that reads the instance",
			linkedSignalOf(objectExpression([property(instanceMember, readsInstance, { computed: true })]))
		],
		["a spread of the instance", linkedSignalOf(objectExpression([spreadElement(thisExpression())]))],
		[
			"a second argument that reads the instance",
			linkedSignalOf(objectExpression([]), objectExpression([property(identifier("equal"), instanceMember)]))
		],
		["the callback form", linkedSignalOf(readsInstance)],
		["a call without arguments", linkedSignalOf()],
		["a field that is not a call", propertyDefinition(identifier("selected"), { value: identifier("selected") })]
	])("rejects %s", (_case, field) => {
		expect.assertions(1);

		expect(optionsInitializeWithoutInstanceCode(field)).toBe(false);
	});
});
