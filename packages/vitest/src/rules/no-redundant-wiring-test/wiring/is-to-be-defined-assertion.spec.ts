import {
	callExpression,
	identifier,
	memberExpression,
	parenthesizedExpression,
	spreadElement
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { expectCall } from "../testing/expect-call";
import { expectDefined } from "../testing/expect-defined";
import { expectMatcher } from "../testing/expect-matcher";
import { isToBeDefinedAssertion } from "./is-to-be-defined-assertion";

const toBeDefined = identifier("toBeDefined");

describe(isToBeDefinedAssertion, () => {
	it("should accept expect(value).toBeDefined()", () => {
		expect.assertions(1);

		expect(isToBeDefinedAssertion(expectDefined())).toBe(true);
	});

	it("should accept a parenthesized assertion", () => {
		expect.assertions(1);

		expect(isToBeDefinedAssertion(parenthesizedExpression(expectDefined()))).toBe(true);
	});

	it("should accept a non-null value", () => {
		expect.assertions(1);

		const value = { expression: identifier("worker"), type: "TSNonNullExpression" } as ESTree.TSNonNullExpression;

		expect(isToBeDefinedAssertion(expectDefined(value))).toBe(true);
	});

	it("should reject a different matcher", () => {
		expect.assertions(1);

		expect(isToBeDefinedAssertion(expectMatcher("toBe"))).toBe(false);
	});

	it("should reject expect.not.toBeDefined", () => {
		expect.assertions(1);

		const not = memberExpression(expectCall(), identifier("not"));

		expect(isToBeDefinedAssertion(callExpression(memberExpression(not, toBeDefined)))).toBe(false);
	});

	it("should reject a matcher argument", () => {
		expect.assertions(1);

		const node = callExpression(memberExpression(expectCall(), toBeDefined), [identifier("extra")]);

		expect(isToBeDefinedAssertion(node)).toBe(false);
	});

	it("should reject expect() with no value", () => {
		expect.assertions(1);

		const emptyExpect = callExpression(identifier("expect"));

		expect(isToBeDefinedAssertion(callExpression(memberExpression(emptyExpect, toBeDefined)))).toBe(false);
	});

	it("should reject a spread expect argument", () => {
		expect.assertions(1);

		const spreadExpect = callExpression(identifier("expect"), [spreadElement(identifier("values"))]);

		expect(isToBeDefinedAssertion(callExpression(memberExpression(spreadExpect, toBeDefined)))).toBe(false);
	});

	it("should reject optional toBeDefined", () => {
		expect.assertions(1);

		const callee = memberExpression(expectCall(), toBeDefined, { optional: true });

		expect(isToBeDefinedAssertion(callExpression(callee))).toBe(false);
	});

	it("should reject computed toBeDefined", () => {
		expect.assertions(1);

		const callee = memberExpression(expectCall(), toBeDefined, { computed: true });

		expect(isToBeDefinedAssertion(callExpression(callee))).toBe(false);
	});

	it("should reject a callee that is not expect", () => {
		expect.assertions(1);

		const assertCall = callExpression(identifier("assert"), [identifier("worker")]);

		expect(isToBeDefinedAssertion(callExpression(memberExpression(assertCall, toBeDefined)))).toBe(false);
	});
});
