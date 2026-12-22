import { describe, expect, it } from "vitest";

import { stateSource } from "../testing/state-source";
import { isFieldSignature } from "./is-field-signature";

const { typeOf } = stateSource;

/** Whether each call signature of a declaration of the state source is a field signature. */
function fieldSignatures(declaration: string): boolean[] {
	return typeOf(declaration)
		.getCallSignatures()
		.map((signature) => isFieldSignature(signature));
}

describe(isFieldSignature, () => {
	it.each([
		["FieldTree", "email"],
		["Field", "plainField"]
	])("accepts the call that %s declares", (_name, declaration) => {
		expect.assertions(1);

		expect(fieldSignatures(declaration)).toStrictEqual([true]);
	});

	it.each([
		["a function returning a FieldState declares", "readEmailState"],
		["a type of the application returning a FieldState declares", "ownField"],
		["a type alias of another package declares", "total"]
	])("rejects the call that %s", (_name, declaration) => {
		expect.assertions(1);

		expect(fieldSignatures(declaration)).toStrictEqual([false]);
	});
});
