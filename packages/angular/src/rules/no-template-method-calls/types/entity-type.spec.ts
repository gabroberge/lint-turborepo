import { PropertyRead } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { entityType } from "./entity-type";
import { templateEntity } from "./template-entity";

/** The type of the template name the last call of `template` calls. */
function calleeType(template: string): string | null {
	const { callee, scope } = hostCall(template, -1);
	const read = instanceOf(callee, PropertyRead);
	const entity = templateEntity(read, scope);

	if (entity === null) {
		throw new Error(`The last callee of ${template} is not a template name`);
	}

	return typeText(entityType(entity, read, scope));
}

describe(entityType, () => {
	it.each([
		["a @let, as its value", "@let run = format; {{ run() }}", "() => string"],
		["an @for item, as an item of its collection", "@for (item of items; track $index) { {{ item() }} }", "Item"],
		["an @if alias, as its condition", "@if (store; as current) { {{ current() }} }", "Store"],
		["a #ref on a native element, as that element", "<input #box> {{ box() }}", "HTMLInputElement"]
	])("types %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(calleeType(template)).toBe(expected);
	});
});
