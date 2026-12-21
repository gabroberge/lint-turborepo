import { PropertyRead, TmplAstReference } from "@angular/compiler";
import { instanceOf } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { referenceType } from "./reference-type";

/** The type of the reference that the callee of the last call of `template` reads. */
function calleeType(template: string): string | null {
	const { callee, scope } = hostCall(template, -1);
	const read = instanceOf(callee, PropertyRead);

	return typeText(referenceType(instanceOf(scope.bound.getExpressionTarget(read), TmplAstReference), scope));
}

describe(referenceType, () => {
	it.each([
		["<input>", "<input #box> {{ box() }}", "HTMLInputElement"],
		["<button>", "<button #box></button> {{ box() }}", "HTMLButtonElement"]
	])("types a reference on %s as that element", (_name, template, expected) => {
		expect.assertions(1);

		expect(calleeType(template)).toBe(expected);
	});

	it.each([
		["an element whose name has a dash", "<app-card #card /> {{ card() }}"],
		["a reference that names a directive", '<form #f="ngForm"></form> {{ f() }}'],
		["a reference on an ng-template", "<ng-template #tpl></ng-template> {{ tpl() }}"],
		["an element the DOM does not know", "<widget #w></widget> {{ w() }}"]
	])("gives null for %s", (_name, template) => {
		expect.assertions(1);

		expect(calleeType(template)).toBeNull();
	});
});
