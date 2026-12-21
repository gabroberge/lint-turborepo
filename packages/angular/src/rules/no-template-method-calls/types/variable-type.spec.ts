import { PropertyRead, TmplAstVariable } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { variableType } from "./variable-type";

/** The type of the variable that the callee of the last call of `template` reads. */
function calleeType(template: string): string | null {
	const { callee, scope } = hostCall(template, -1);
	const read = instanceOf(callee, PropertyRead);

	return typeText(variableType(instanceOf(scope.bound.getExpressionTarget(read), TmplAstVariable), scope));
}

describe(variableType, () => {
	it.each([
		["an @for item, as an item of its collection", "@for (item of items; track $index) { {{ item() }} }", "Item"],
		["an @if alias, as its condition", "@if (maybe; as current) { {{ current() }} }", "Store | undefined"]
	])("types %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(calleeType(template)).toBe(expected);
	});

	it.each([
		["an @for context variable", "@for (item of items; track $index) { {{ $index() }} }"],
		["a let- variable", "<ng-template let-item> {{ item() }} </ng-template>"]
	])("gives null for %s", (_name, template) => {
		expect.assertions(1);

		expect(calleeType(template)).toBeNull();
	});
});
