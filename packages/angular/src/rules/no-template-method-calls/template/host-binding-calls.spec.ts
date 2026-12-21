import { describe, expect, it } from "vitest";

import { callTexts } from "../testing/call-texts";
import { hostBindingCalls } from "./host-binding-calls";

describe(hostBindingCalls, () => {
	it.each([
		["a call", "isActive()", ["isActive()"]],
		["several calls", "isActive() && isOpen()", ["isActive()", "isOpen()"]],
		["a call made on a call", "user().greet()", ["user().greet()", "user()"]],
		["no call", "active", []]
	])("collects %s", (_name, expression, expected) => {
		expect.assertions(1);

		expect(callTexts(expression, hostBindingCalls(expression, "component.ts").calls)).toStrictEqual(expected);
	});

	it("collects nothing from an expression that does not parse", () => {
		expect.assertions(1);

		expect(hostBindingCalls("isActive(", "component.ts").calls).toStrictEqual([]);
	});

	it("binds no template name", () => {
		expect.assertions(1);

		const { bound, calls } = hostBindingCalls("user.greet()", "component.ts");

		expect(calls.map((call) => bound.getExpressionTarget(call.receiver))).toStrictEqual([null]);
	});
});
