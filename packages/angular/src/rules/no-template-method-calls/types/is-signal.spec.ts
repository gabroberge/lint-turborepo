import { describe, expect, it } from "vitest";

import { stateSource } from "../testing/state-source";
import { isSignal } from "./is-signal";

const { checker, typeOf } = stateSource;

describe(isSignal, () => {
	it.each([
		["a signal", "title"],
		["a computed", "total"],
		["an input", "label"],
		["a required input", "code"],
		["a model", "quantity"],
		["a linked signal", "selected"],
		["an alias of a signal type", "aliasedSignal"],
		["a signal with members of its own", "storeSignal"],
		["a union of signals", "eitherSignal"],
		["a type of the application branded with Angular's SIGNAL", "brandedSignal"]
	])("accepts %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isSignal(typeOf(declaration), checker)).toBe(true);
	});

	it.each([
		["a function", "format"],
		["a function branded with another symbol named SIGNAL", "fakeSignal"],
		["a function with a property named as TypeScript names the brand", "namedLikeBrand"],
		["a union of a signal and a function", "signalOrFunction"],
		["an object holding a signal", "holder"],
		["a Signal Forms form", "accountForm"]
	])("rejects %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isSignal(typeOf(declaration), checker)).toBe(false);
	});
});
