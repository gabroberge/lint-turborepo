import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { arrow } from "../testing/arrow";
import { call } from "../testing/call";
import { identifier } from "../testing/identifier";
import { member } from "../testing/member";
import { isBeforeEachCall } from "./is-before-each-call";

describe(isBeforeEachCall, () => {
	it("should accept beforeEach", () => {
		expect.assertions(1);

		expect(isBeforeEachCall(call(identifier("beforeEach"), [arrow()]))).toBe(true);
	});

	it("should accept a parenthesized beforeEach", () => {
		expect.assertions(1);

		const callee = { expression: identifier("beforeEach"), type: "ParenthesizedExpression" } as ESTree.Expression;

		expect(isBeforeEachCall(call(callee, [arrow()]))).toBe(true);
	});

	it("should reject beforeAll", () => {
		expect.assertions(1);

		expect(isBeforeEachCall(call(identifier("beforeAll"), [arrow()]))).toBe(false);
	});

	it("should reject afterEach", () => {
		expect.assertions(1);

		expect(isBeforeEachCall(call(identifier("afterEach"), [arrow()]))).toBe(false);
	});

	it("should reject a member form", () => {
		expect.assertions(1);

		expect(isBeforeEachCall(call(member(identifier("beforeEach"), "skip"), [arrow()]))).toBe(false);
	});
});
