import { callExpression, identifier, memberExpression, parenthesizedExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { rootCallee } from "./root-callee";

describe(rootCallee, () => {
	it("should return an identifier callee", () => {
		expect.assertions(1);

		const expectId = identifier("expect");

		expect(rootCallee(expectId)).toBe(expectId);
	});

	it("should walk through a member expression", () => {
		expect.assertions(1);

		const expectId = identifier("expect");

		expect(rootCallee(memberExpression(expectId, identifier("assertions")))).toBe(expectId);
	});

	it("should walk through a nested call", () => {
		expect.assertions(1);

		const expectId = identifier("expect");

		expect(rootCallee(memberExpression(callExpression(expectId), identifier("toBe")))).toBe(expectId);
	});

	it("should unwrap a parenthesized callee", () => {
		expect.assertions(1);

		const expectId = identifier("expect");

		expect(rootCallee(parenthesizedExpression(expectId))).toBe(expectId);
	});

	it("should stop at a non-expect identifier", () => {
		expect.assertions(1);

		const foo = identifier("foo");

		expect(rootCallee(memberExpression(foo, identifier("expect")))).toBe(foo);
	});
});
