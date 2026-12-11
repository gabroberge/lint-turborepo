import {
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	expressionStatement,
	identifier
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { containsNodeType } from "./contains-node-type";

describe(containsNodeType, () => {
	it("should find the type on the node itself", () => {
		expect.assertions(1);

		expect(containsNodeType(callExpression(identifier("run")), "CallExpression")).toBe(true);
	});

	it("should find the type on a nested descendant", () => {
		expect.assertions(1);

		const root = arrowFunctionExpression(blockStatement([expressionStatement(callExpression(identifier("run")))]));

		expect(containsNodeType(root, "CallExpression")).toBe(true);
	});

	it("should report a missing type", () => {
		expect.assertions(1);

		const root = arrowFunctionExpression(blockStatement([expressionStatement(identifier("value"))]));

		expect(containsNodeType(root, "CallExpression")).toBe(false);
	});
});
