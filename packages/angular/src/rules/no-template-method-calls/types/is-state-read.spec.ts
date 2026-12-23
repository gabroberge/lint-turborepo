import { describe, expect, it } from "vitest";

import { stateSource } from "../testing/state-source";
import { isStateRead } from "./is-state-read";

describe(isStateRead, () => {
	it.each([
		["a signal", "title"],
		["a Signal Forms field", "email"],
		["a union of a signal and a field", "signalOrField"]
	])("accepts %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isStateRead(stateSource().typeOf(declaration), stateSource().checker)).toBe(true);
	});

	it.each([
		["a function", "format"],
		["a function returning a FieldState", "readEmailState"],
		["a union of a signal and a function", "signalOrFunction"],
		["a union of a field and a function", "fieldOrFunction"]
	])("rejects %s", (_name, declaration) => {
		expect.assertions(1);

		expect(isStateRead(stateSource().typeOf(declaration), stateSource().checker)).toBe(false);
	});
});
