import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { arrow } from "../testing/arrow";
import { call } from "../testing/call";
import { identifier } from "../testing/identifier";
import { lastFunctionArgument } from "./last-function-argument";

describe(lastFunctionArgument, () => {
	it("should return the last written function", () => {
		expect.assertions(1);

		const first = arrow();
		const last = arrow();

		expect(lastFunctionArgument(call(identifier("it"), [first, last]))).toBe(last);
	});

	it("should skip a trailing non-function argument", () => {
		expect.assertions(1);

		const callback = arrow();
		const timeout = { type: "Literal", value: 1000 } as ESTree.Argument;

		expect(lastFunctionArgument(call(identifier("it"), [callback, timeout]))).toBe(callback);
	});

	it("should unwrap a parenthesized function", () => {
		expect.assertions(1);

		const callback = arrow();
		const wrapped = { expression: callback, type: "ParenthesizedExpression" } as ESTree.Argument;

		expect(lastFunctionArgument(call(identifier("beforeEach"), [wrapped]))).toBe(callback);
	});

	it("should ignore a function passed by reference", () => {
		expect.assertions(1);

		expect(lastFunctionArgument(call(identifier("beforeEach"), [identifier("setup")]))).toBeNull();
	});

	it("should ignore a spread argument", () => {
		expect.assertions(1);

		const spread = { argument: arrow(), type: "SpreadElement" } as unknown as ESTree.Argument;

		expect(lastFunctionArgument(call(identifier("it"), [spread]))).toBeNull();
	});
});
