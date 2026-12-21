import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { itemType } from "./item-type";

/** The item type of the collection the first call of `template` is made on. */
function itemsOf(template: string): string | null {
	const { callee, scope } = hostCall(template);

	return typeText(itemType(callee, scope));
}

describe(itemType, () => {
	it("types the items of an array", () => {
		expect.assertions(1);

		expect(itemsOf("{{ items() }}")).toBe("Item");
	});

	// The checker orders a union's members by when their types were created, which depends on the tests that ran before.
	it("types the items of a tuple as the union of its elements", () => {
		expect.assertions(1);

		expect(itemsOf("{{ pair() }}")?.split(" | ").toSorted()).toStrictEqual(["Item", "Store"]);
	});

	it.each([
		["a collection that is not array-like", "{{ set() }}"],
		["a collection of unknown type", "{{ missing() }}"]
	])("gives null for %s", (_name, template) => {
		expect.assertions(1);

		expect(itemsOf(template)).toBeNull();
	});
});
