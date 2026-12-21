import { arrowFunctionExpression, callExpression, functionExpression, identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isInlineFunction } from "./is-inline-function";

describe(isInlineFunction, () => {
	it.each([
		["an arrow function", arrowFunctionExpression()],
		["a function expression", functionExpression()]
	])("accepts %s", (_case, node) => {
		expect.assertions(1);

		expect(isInlineFunction(node)).toBe(true);
	});

	it.each<[string, ESTree.Node | undefined]>([
		["a reference to a function", identifier("compute")],
		["a call", callExpression(identifier("compute"))],
		["no node", undefined]
	])("rejects %s", (_case, node) => {
		expect.assertions(1);

		expect(isInlineFunction(node)).toBe(false);
	});
});
