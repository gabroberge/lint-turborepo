import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { returnType } from "./return-type";

/** What the callee of the first call of `template` returns. */
function returned(template: string): string | null {
	const { callee, scope } = hostCall(template);

	return typeText(returnType(callee, scope));
}

describe(returnType, () => {
	it.each([
		["a method", "{{ make() }}", "Store"],
		["an optional method", "{{ maybe?.count() }}", "number"]
	])("gives what %s returns", (_name, template, expected) => {
		expect.assertions(1);

		expect(returned(template)).toBe(expected);
	});

	it.each([
		["a value that is not callable", "{{ store() }}"],
		["a callee of unknown type", "{{ missing() }}"]
	])("gives null for %s", (_name, template) => {
		expect.assertions(1);

		expect(returned(template)).toBeNull();
	});
});
