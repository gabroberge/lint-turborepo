import { describe, expect, it } from "vitest";

import { stateSource } from "../testing/state-source";
import { isMethod } from "./is-method";

const { checker, typeOf } = stateSource;

describe(isMethod, () => {
	it.each([
		["a function", "format"],
		["a function that may be undefined", "maybeFormat"],
		["a function returning a FieldState", "readEmailState"],
		["a value that is either a signal or a function", "signalOrFunction"]
	])("accepts %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isMethod(typeOf(declaration), checker)).toBe(true);
	});

	it.each([
		["a signal", "title"],
		["a Signal Forms field", "email"],
		["a value that is not callable", "holder"],
		["an untyped value", "anything"]
	])("rejects %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isMethod(typeOf(declaration), checker)).toBe(false);
	});

	it("rejects a callee without a type", () => {
		expect.assertions(1);

		expect(isMethod(null, checker)).toBe(false);
	});
});
