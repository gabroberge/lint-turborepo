import { arrowFunctionExpression, blockStatement, expressionStatement, identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { expectCall } from "../testing/expect-call";
import { expectInOwnBody } from "./in-own-body";

describe(expectInOwnBody, () => {
	it("should find expect in the callback body", () => {
		expect.assertions(1);

		const body = blockStatement([expressionStatement(expectCall())]);

		expect(expectInOwnBody(arrowFunctionExpression(body))).toBe(true);
	});

	it("should find expect in an expression-body arrow", () => {
		expect.assertions(1);

		expect(expectInOwnBody(arrowFunctionExpression(expectCall()))).toBe(true);
	});

	it("should find expect inside ordinary control flow", () => {
		expect.assertions(1);

		const branch = {
			consequent: blockStatement([expressionStatement(expectCall())]),
			test: identifier("ok"),
			type: "IfStatement"
		} as unknown as ESTree.Statement;

		expect(expectInOwnBody(arrowFunctionExpression(blockStatement([branch])))).toBe(true);
	});

	it("should find expect in a default parameter of the callback", () => {
		expect.assertions(1);

		const param = {
			left: identifier("value"),
			right: expectCall(),
			type: "AssignmentPattern"
		} as unknown as ESTree.ParamPattern;

		expect(expectInOwnBody(arrowFunctionExpression(undefined, { params: [param] }))).toBe(true);
	});

	it("should ignore expect inside a nested arrow", () => {
		expect.assertions(1);

		const nested = arrowFunctionExpression(blockStatement([expressionStatement(expectCall())]));

		expect(expectInOwnBody(arrowFunctionExpression(blockStatement([expressionStatement(nested)])))).toBe(false);
	});

	it("should ignore expect inside a nested function declaration", () => {
		expect.assertions(1);

		const nested = {
			async: false,
			body: blockStatement([expressionStatement(expectCall())]),
			generator: false,
			id: identifier("assertAccount"),
			params: [],
			type: "FunctionDeclaration"
		} as unknown as ESTree.Statement;

		expect(expectInOwnBody(arrowFunctionExpression(blockStatement([nested])))).toBe(false);
	});

	it("should ignore an empty body", () => {
		expect.assertions(1);

		expect(expectInOwnBody(arrowFunctionExpression())).toBe(false);
	});
});
