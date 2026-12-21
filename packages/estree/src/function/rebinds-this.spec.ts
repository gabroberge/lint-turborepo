import {
	arrowFunctionExpression,
	classExpression,
	functionExpression,
	identifier,
	thisExpression
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { rebindsThis } from "./rebinds-this";

describe(rebindsThis, () => {
	it.each([
		["a function expression", functionExpression()],
		["a class body", classExpression([]).body as ESTree.Node]
	])("is true for %s", (_case, node) => {
		expect.assertions(1);

		expect(rebindsThis(node)).toBe(true);
	});

	it.each([
		["an arrow function", arrowFunctionExpression(thisExpression())],
		["a class expression, whose superclass keeps the outer this", classExpression([])],
		["an identifier", identifier("value")]
	])("is false for %s", (_case, node) => {
		expect.assertions(1);

		expect(rebindsThis(node)).toBe(false);
	});
});
