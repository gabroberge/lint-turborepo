import {
	arrowFunctionExpression,
	callExpression,
	identifier,
	memberExpression,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { executableTestFromCall } from "./from-call";

function itMember(name: string): ReturnType<typeof memberExpression> {
	return memberExpression(identifier("it"), identifier(name));
}

describe(executableTestFromCall, () => {
	it("should return the inline it callback", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		const node = callExpression(identifier("it"), [stringLiteral("creates the transaction"), callback]);

		expect(executableTestFromCall(node)).toStrictEqual({ callback, callee: "it", node });
	});

	it("should return the inline test callback", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		const node = callExpression(identifier("test"), [stringLiteral("creates the transaction"), callback]);

		expect(executableTestFromCall(node)).toStrictEqual({ callback, callee: "test", node });
	});

	it("should accept the call that receives an each callback", () => {
		expect.assertions(1);

		const callback = arrowFunctionExpression();
		const node = callExpression(callExpression(itMember("each")), [stringLiteral("handles %s"), callback]);

		expect(executableTestFromCall(node)).toStrictEqual({ callback, callee: "it", node });
	});

	it("should ignore it.todo even with a callback", () => {
		expect.assertions(1);

		const node = callExpression(itMember("todo"), [stringLiteral("pending"), arrowFunctionExpression()]);

		expect(executableTestFromCall(node)).toBeNull();
	});

	it("should ignore a factory call", () => {
		expect.assertions(1);

		expect(executableTestFromCall(callExpression(itMember("each")))).toBeNull();
	});

	it("should ignore a call with no callback", () => {
		expect.assertions(1);

		expect(executableTestFromCall(callExpression(itMember("skip"), [stringLiteral("pending")]))).toBeNull();
	});

	it("should ignore a callback passed by identifier", () => {
		expect.assertions(1);

		const node = callExpression(identifier("it"), [stringLiteral("title"), identifier("myTest")]);

		expect(executableTestFromCall(node)).toBeNull();
	});
});
