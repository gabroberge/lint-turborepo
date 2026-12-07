import type { FunctionNode } from "@gabroberge/oxlint-estree";
import {
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	expressionStatement,
	identifier,
	memberExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { expectDefined } from "../testing/expect-defined";
import { isMinimalWiringBody } from "./is-minimal-wiring-body";

describe(isMinimalWiringBody, () => {
	it("should accept an expression-bodied toBeDefined", () => {
		expect.assertions(1);

		expect(isMinimalWiringBody(arrowFunctionExpression(expectDefined()))).toBe(true);
	});

	it("should accept a block of toBeDefined statements", () => {
		expect.assertions(1);

		const body = blockStatement([expressionStatement(expectDefined()), expressionStatement(expectDefined())]);

		expect(isMinimalWiringBody(arrowFunctionExpression(body))).toBe(true);
	});

	it("should reject an empty block", () => {
		expect.assertions(1);

		expect(isMinimalWiringBody(arrowFunctionExpression())).toBe(false);
	});

	it("should reject a missing body", () => {
		expect.assertions(1);

		expect(isMinimalWiringBody({ body: null, type: "FunctionExpression" } as FunctionNode)).toBe(false);
	});

	it("should reject another matcher in the block", () => {
		expect.assertions(1);

		const expectCall = callExpression(identifier("expect"), [identifier("worker")]);
		const toBe = callExpression(memberExpression(expectCall, identifier("toBe")));
		const body = blockStatement([expressionStatement(expectDefined()), expressionStatement(toBe)]);

		expect(isMinimalWiringBody(arrowFunctionExpression(body))).toBe(false);
	});

	it("should reject a non-assertion statement", () => {
		expect.assertions(1);

		const run = callExpression(memberExpression(identifier("worker"), identifier("run")));
		const body = blockStatement([expressionStatement(run)]);

		expect(isMinimalWiringBody(arrowFunctionExpression(body))).toBe(false);
	});
});
