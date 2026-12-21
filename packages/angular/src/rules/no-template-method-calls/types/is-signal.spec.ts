import { describe, expect, it } from "vitest";

import { hostSource } from "../testing/typed-host";
import { isSignal } from "./is-signal";

const { checker, typeOf } = hostSource;

describe(isSignal, () => {
	it.each([
		["a signal", "title"],
		["a computed", "total"],
		["an input", "label"],
		["a required input", "code"],
		["a model", "quantity"],
		["a linked signal", "selected"]
	])("accepts %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isSignal(typeOf(declaration), checker)).toBe(true);
	});

	it.each([
		["a function", "format"],
		["an object holding a signal", "holder"],
		["a Signal Forms form", "accountForm"]
	])("rejects %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isSignal(typeOf(declaration), checker)).toBe(false);
	});
});
