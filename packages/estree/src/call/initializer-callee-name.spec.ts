import {
	callExpression,
	identifier,
	memberExpression,
	parenthesizedExpression,
	tsAsExpression
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { initializerCalleeName } from "./initializer-callee-name";

const injectCall = callExpression(identifier("inject"), [identifier("Router")]);

describe(initializerCalleeName, () => {
	it.each<[string, ESTree.Expression, string]>([
		["an identifier callee", injectCall, "inject"],
		[
			"a dotted callee",
			callExpression(memberExpression(identifier("input"), identifier("required"))),
			"input.required"
		],
		["a call in parentheses", parenthesizedExpression(injectCall), "inject"],
		["a call under a type assertion", tsAsExpression(injectCall), "inject"],
		["a callee in parentheses", callExpression(parenthesizedExpression(identifier("inject"))), "inject"]
	])("names %s", (_case, value, name) => {
		expect.assertions(1);

		expect(initializerCalleeName(value)).toBe(name);
	});

	it.each<[string, ESTree.Expression | null]>([
		["no value", null],
		["a value that is not a call", identifier("router")],
		["an access on the result", memberExpression(injectCall, identifier("state"))],
		[
			"a deeper callee chain",
			callExpression(memberExpression(memberExpression(identifier("a"), identifier("b")), identifier("c")))
		],
		["a call of a call", callExpression(callExpression(identifier("factory")))]
	])("gives null for %s", (_case, value) => {
		expect.assertions(1);

		expect(initializerCalleeName(value)).toBeNull();
	});
});
