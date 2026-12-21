import { describe, expect, it } from "vitest";

import { hostSource } from "../testing/typed-host";
import { isFieldTree } from "./is-field-tree";

const { typeOf } = hostSource;

describe(isFieldTree, () => {
	it.each([
		["a form", "accountForm"],
		["a field of a form", "email"]
	])("accepts %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isFieldTree(typeOf(declaration))).toBe(true);
	});

	it.each([
		["a function", "format"],
		["a function returning a FieldState that is not Angular's", "ownFieldState"],
		["a value that is not callable", "holder"]
	])("rejects %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isFieldTree(typeOf(declaration))).toBe(false);
	});
});
