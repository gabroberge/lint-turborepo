import {
	identifier,
	objectExpression,
	parenthesizedExpression,
	property,
	stringLiteral,
	withRange
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostBindings } from "./host-bindings";

describe(hostBindings, () => {
	const source = '"isActive()"';
	const active = withRange(stringLiteral("isActive()"), 0, source.length);
	const host = objectExpression([
		property(stringLiteral("[class.active]"), active),
		property(stringLiteral("(click)"), stringLiteral("toggle()")),
		property(stringLiteral("role"), stringLiteral("button"))
	]);
	const binding = { kind: "inline", node: active, start: 1, text: "isActive()" };

	it("gives the expression of each property binding", () => {
		expect.assertions(1);

		expect(hostBindings(objectExpression([property(identifier("host"), host)]), source)).toStrictEqual([binding]);
	});

	it("reads a host object and a binding inside wrappers", () => {
		expect.assertions(1);

		const wrapped = objectExpression([property(stringLiteral("[class.active]"), parenthesizedExpression(active))]);

		expect(
			hostBindings(objectExpression([property(identifier("host"), parenthesizedExpression(wrapped))]), source)
		).toStrictEqual([binding]);
	});

	it.each([
		["metadata without host", []],
		["a host that is not an object literal", [property(identifier("host"), identifier("hostConfig"))]],
		[
			"a binding whose expression is not a static string",
			[property(identifier("host"), objectExpression([property(stringLiteral("[title]"), identifier("title"))]))]
		]
	])("gives no binding for %s", (_name, properties) => {
		expect.assertions(1);

		expect(hostBindings(objectExpression(properties), "")).toStrictEqual([]);
	});
});
