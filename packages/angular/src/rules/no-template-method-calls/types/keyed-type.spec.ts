import { KeyedRead, SafeKeyedRead } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { keyedType } from "./keyed-type";

/** The type of the keyed read the first call of `template` calls. */
function calleeType(template: string): string | null {
	const { callee, scope } = hostCall(template);

	return typeText(keyedType(instanceOf(callee, KeyedRead), scope));
}

describe(keyedType, () => {
	it.each([
		["an array item", "{{ items[0]() }}", "Item"],
		["a tuple element, by its literal index", "{{ pair[0]() }}", "Store"],
		["a record value", "{{ byId['a']() }}", "Item"],
		["an array item, by a key that is not literal", "{{ items[pair]() }}", "Item"]
	])("types %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(calleeType(template)).toBe(expected);
	});

	it("types a safe keyed read", () => {
		expect.assertions(1);

		const { callee, scope } = hostCall("{{ items?.[0]() }}");

		expect(typeText(keyedType(instanceOf(callee, SafeKeyedRead), scope))).toBe("Item");
	});

	it.each([
		["a value of unknown type", "{{ missing[0]() }}"],
		["a value without an index", "{{ store[0]() }}"]
	])("gives null for %s", (_name, template) => {
		expect.assertions(1);

		expect(calleeType(template)).toBeNull();
	});
});
