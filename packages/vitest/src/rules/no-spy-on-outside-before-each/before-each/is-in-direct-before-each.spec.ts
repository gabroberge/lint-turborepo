import {
	arrowFunctionExpression,
	blockStatement,
	callExpression,
	expressionStatement,
	identifier,
	withParents
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { isInDirectBeforeEach } from "./is-in-direct-before-each";

function hook(name: string, callback: ESTree.Expression): ESTree.CallExpression {
	return withParents(callExpression(identifier(name), [callback]));
}

describe(isInDirectBeforeEach, () => {
	it("should own a call written in the beforeEach callback", () => {
		expect.assertions(1);

		const spy = callExpression(identifier("spyOn"));
		hook("beforeEach", arrowFunctionExpression(blockStatement([expressionStatement(spy)])));

		expect(isInDirectBeforeEach(spy)).toBe(true);
	});

	it("should not own a call in a function nested in the beforeEach callback", () => {
		expect.assertions(1);

		const spy = callExpression(identifier("spyOn"));
		const nested = arrowFunctionExpression(blockStatement([expressionStatement(spy)]));
		hook("beforeEach", arrowFunctionExpression(blockStatement([expressionStatement(nested)])));

		expect(isInDirectBeforeEach(spy)).toBe(false);
	});

	it("should not own a call in a beforeAll callback", () => {
		expect.assertions(1);

		const spy = callExpression(identifier("spyOn"));
		hook("beforeAll", arrowFunctionExpression(blockStatement([expressionStatement(spy)])));

		expect(isInDirectBeforeEach(spy)).toBe(false);
	});

	it("should not own a call outside any function", () => {
		expect.assertions(1);

		const spy = callExpression(identifier("spyOn"));
		withParents(blockStatement([expressionStatement(spy)]));

		expect(isInDirectBeforeEach(spy)).toBe(false);
	});
});
