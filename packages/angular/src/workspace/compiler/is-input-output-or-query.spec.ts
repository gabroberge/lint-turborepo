import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { isInputOutputOrQuery } from "./is-input-output-or-query";

/** Whether the member of the `Uses` component of the fixture is an input, an output or a query. */
function isBound(member: string): boolean {
	return isInputOutputOrQuery(fixtureProgram(), fixtureClass("uses.ts", "Uses"), member);
}

describe(isInputOutputOrQuery, { timeout: 60_000 }, () => {
	it.each([
		["a signal input", "name"],
		["a model", "opened"],
		["an output", "saved"],
		["a signal view query", "field"],
		["a signal content query", "projected"],
		["a decorated input", "decorated"],
		["a decorated output", "decoratedChange"],
		["a decorated query", "slot"],
		["an input listed in the decorator", "listed"],
		["an output listed in the decorator", "listedChange"]
	])("tells %s", (_name, member) => {
		expect.assertions(1);

		expect(isBound(member)).toBe(true);
	});

	it.each([
		["a plain field", "label"],
		["a method", "toggle"],
		["a name the class does not declare", "missing"]
	])("does not tell %s", (_name, member) => {
		expect.assertions(1);

		expect(isBound(member)).toBe(false);
	});

	it("does not tell a member of a class that is no directive", () => {
		expect.assertions(1);

		expect(isInputOutputOrQuery(fixtureProgram(), fixtureClass("inline.ts", "Plain"), "name")).toBe(false);
	});
});
