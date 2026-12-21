import { PropertyRead, SafePropertyRead } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { propertyType } from "./property-type";

/** The type of the property read the first call of `template` calls. */
function calleeType(template: string): string | null {
	const { callee, scope } = hostCall(template);

	return typeText(propertyType(instanceOf(callee, PropertyRead), scope));
}

describe(propertyType, () => {
	it.each([
		["a component member", "{{ format() }}", "() => string"],
		["a component member read through this", "{{ this.format() }}", "() => string"],
		["a member of a member", "{{ store.count() }}", "() => number"],
		["a name the template declares", "@let run = format; {{ run() }}", "() => string"],
		["a template name that shadows a member", "@for (format of items; track $index) { {{ format() }} }", "Item"]
	])("types %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(calleeType(template)).toBe(expected);
	});

	it("types a safe read of a member", () => {
		expect.assertions(1);

		const { callee, scope } = hostCall("{{ maybe?.count() }}");

		expect(typeText(propertyType(instanceOf(callee, SafePropertyRead), scope))).toBe("() => number");
	});

	it.each([
		["a name the component does not have", "{{ missing() }}"],
		["a member of a value of unknown type", "{{ missing.count() }}"]
	])("gives null for %s", (_name, template) => {
		expect.assertions(1);

		expect(calleeType(template)).toBeNull();
	});
});
