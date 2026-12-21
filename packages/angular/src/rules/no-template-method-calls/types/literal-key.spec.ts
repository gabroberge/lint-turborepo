import { KeyedRead } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { literalKey } from "./literal-key";

/** The literal key of the keyed read that the first call of `template` calls. */
function keyOf(template: string): string | null {
	return literalKey(instanceOf(hostCall(template).callee, KeyedRead).key);
}

describe(literalKey, () => {
	it.each([
		["a number", "{{ items[0]() }}", "0"],
		["a string", "{{ byId['a']() }}", "a"]
	])("spells %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(keyOf(template)).toBe(expected);
	});

	it.each([
		["a key that is not a literal", "{{ items[pair]() }}"],
		["a literal that is not a string or number", "{{ items[true]() }}"]
	])("gives null for %s", (_name, template) => {
		expect.assertions(1);

		expect(keyOf(template)).toBeNull();
	});
});
