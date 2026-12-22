import { parseTemplate } from "@angular/compiler";
import type { TmplAstLetDeclaration } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { isMemberValue } from "./is-member-value";

/** Whether the value of `@let user = <value>;` is the value of the member `user`. */
function isUserValue(value: string): boolean {
	const [declaration] = parseTemplate(`@let user = ${value};`, "component.ts").nodes as TmplAstLetDeclaration[];

	if (declaration === undefined) {
		throw new Error("The template declares nothing");
	}

	return isMemberValue(declaration.value, "user");
}

describe(isMemberValue, () => {
	it.each([
		["a read of the member", "user"],
		["a read through `this`", "this.user"],
		["a call of the member", "user()"]
	])("accepts %s", (_name, value) => {
		expect.assertions(1);

		expect(isUserValue(value)).toBe(true);
	});

	it.each([
		["a read of another member", "other"],
		["a read of a member of the member", "user.name"],
		["a call with arguments", "user(1)"],
		["a call of a member of the member", "user.get()"],
		["a pipe on the member", "user | async"],
		["a read of the member of another object", "other.user"],
		["a literal", "1"]
	])("rejects %s", (_name, value) => {
		expect.assertions(1);

		expect(isUserValue(value)).toBe(false);
	});
});
