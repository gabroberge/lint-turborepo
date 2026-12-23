import {
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	expressionStatement,
	identifier,
	unsetRootParent,
	withParents
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { enclosingFunctions } from "./enclosing-functions";

describe(enclosingFunctions, () => {
	it("should list the enclosing functions from the innermost", () => {
		expect.assertions(1);

		const call = callExpression(identifier("run"));
		const inner = arrowFunctionExpression(blockStatement([expressionStatement(call)]));
		const outer = arrowFunctionExpression(blockStatement([expressionStatement(inner)]));
		withParents(outer);

		expect(enclosingFunctions(call)).toStrictEqual([inner, outer]);
	});

	it("should return nothing outside any function", () => {
		expect.assertions(1);

		const call = callExpression(identifier("run"));
		withParents(blockStatement([expressionStatement(call)]));

		expect(enclosingFunctions(call)).toStrictEqual([]);
	});

	it("should not include the node itself", () => {
		expect.assertions(1);

		const inner = arrowFunctionExpression();
		const outer = arrowFunctionExpression(inner);
		withParents(outer);

		expect(enclosingFunctions(inner)).toStrictEqual([outer]);
	});

	it("should stop at a root whose parent is undefined", () => {
		expect.assertions(1);

		const call = callExpression(identifier("run"));
		const outer = arrowFunctionExpression(blockStatement([expressionStatement(call)]));
		withParents(outer);
		unsetRootParent(call);

		expect(enclosingFunctions(call)).toStrictEqual([outer]);
	});
});
