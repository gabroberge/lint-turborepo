import { describe, expect, it } from "vitest";

import { stateSource } from "../testing/state-source";
import { isFieldTree } from "./is-field-tree";

const { typeOf } = stateSource;

describe(isFieldTree, () => {
	it.each([
		["a form", "accountForm"],
		["a field of a form", "email"],
		["an item of an array field", "firstTag"],
		["a readonly field", "readonlyEmail"],
		["an alias of a field type", "aliasedField"],
		["a Field", "plainField"],
		["a field over a form control", "controlField"],
		["a union of fields", "eitherField"]
	])("accepts %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isFieldTree(typeOf(declaration))).toBe(true);
	});

	it.each([
		["a function", "format"],
		["a function returning a FieldState", "readEmailState"],
		["a type of the application whose call returns a FieldState", "ownField"],
		["a union of a field and a function returning a FieldState", "fieldOrFunction"],
		["a signal", "title"],
		["a value that is not callable", "holder"]
	])("rejects %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isFieldTree(typeOf(declaration))).toBe(false);
	});
});
