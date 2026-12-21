import { PropertyRead } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { ownerType } from "./owner-type";

/** The owner type of the property read that the first call of `template` calls. */
function ownerOf(template: string): string | null {
	const { callee, scope } = hostCall(template);

	return typeText(ownerType(instanceOf(callee, PropertyRead), scope));
}

describe(ownerType, () => {
	it.each([
		["a bare name, as the component", "{{ format() }}", "Host"],
		["a name read through this, as the component", "{{ this.format() }}", "Host"],
		["a member, as the value it is read from", "{{ store.count() }}", "Store"],
		["a member of an optional value, without undefined", "{{ maybe!.count() }}", "Store"]
	])("types the owner of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(ownerOf(template)).toBe(expected);
	});

	it("gives null for a member of a value of unknown type", () => {
		expect.assertions(1);

		expect(ownerOf("{{ missing.count() }}")).toBeNull();
	});
});
