import {
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	expressionStatement,
	identifier,
	memberExpression,
	withParents
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { itCall } from "../../../testing/it-call";
import { isInDirectTestBody } from "./is-in-direct-test-body";

describe(isInDirectTestBody, () => {
	it("should own a statement of the test callback", () => {
		expect.assertions(1);

		const statement = expressionStatement(identifier("arrange"));
		withParents(itCall(arrowFunctionExpression(blockStatement([statement]))));

		expect(isInDirectTestBody(statement)).toBe(true);
	});

	it("should not own a statement of a function nested in the test callback", () => {
		expect.assertions(1);

		const statement = expressionStatement(identifier("arrange"));
		const nested = arrowFunctionExpression(blockStatement([statement]));
		withParents(itCall(arrowFunctionExpression(blockStatement([expressionStatement(nested)]))));

		expect(isInDirectTestBody(statement)).toBe(false);
	});

	it("should not own a statement of another call's callback", () => {
		expect.assertions(1);

		const statement = expressionStatement(identifier("arrange"));
		withParents(callExpression(identifier("run"), [arrowFunctionExpression(blockStatement([statement]))]));

		expect(isInDirectTestBody(statement)).toBe(false);
	});

	it("should not own a statement of a function written on a factory call", () => {
		expect.assertions(1);

		const statement = expressionStatement(identifier("arrange"));
		const callee = memberExpression(identifier("it"), identifier("skipIf"));
		withParents(callExpression(callee, [arrowFunctionExpression(blockStatement([statement]))]));

		expect(isInDirectTestBody(statement)).toBe(false);
	});

	it("should not own a statement outside any function", () => {
		expect.assertions(1);

		const statement = expressionStatement(identifier("arrange"));
		withParents(blockStatement([statement]));

		expect(isInDirectTestBody(statement)).toBe(false);
	});
});
