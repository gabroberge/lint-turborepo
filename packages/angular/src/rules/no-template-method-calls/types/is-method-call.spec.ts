import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { isMethodCall } from "./is-method-call";

/** Whether the first call of `template` is a method call. */
function firstIsMethodCall(template: string): boolean {
	const { call, scope } = hostCall(template);

	return isMethodCall(call, scope);
}

describe(isMethodCall, () => {
	it.each([
		["a method", "{{ format() }}"],
		["a method of an optional value", "{{ maybe?.count() }}"],
		["a method read through this", "{{ this.make() }}"]
	])("accepts %s", (_name, template) => {
		expect.assertions(1);

		expect(firstIsMethodCall(template)).toBe(true);
	});

	it.each([
		["a signal read", "{{ title() }}"],
		["a Signal Forms field", "{{ accountForm() }}"],
		["a callee of unknown type", "{{ missing() }}"],
		["a callee that is not callable", "{{ store() }}"]
	])("rejects %s", (_name, template) => {
		expect.assertions(1);

		expect(firstIsMethodCall(template)).toBe(false);
	});
});
