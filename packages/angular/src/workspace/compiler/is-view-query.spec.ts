import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { isViewQuery } from "./is-view-query";

/** Whether the member of the `Uses` component of the fixture is a view query. */
function isQuery(member: string): boolean {
	const checker = fixtureProgram().compiler.getCurrentProgram().getTypeChecker();

	return isViewQuery(checker, fixtureClass("uses.ts", "Uses"), member);
}

describe(isViewQuery, { timeout: 60_000 }, () => {
	it.each([
		["viewChild()", "field"],
		["viewChildren()", "fields"],
		["viewChild.required()", "required"]
	])("tells a field initialized with %s", (_name, member) => {
		expect.assertions(1);

		expect(isQuery(member)).toBe(true);
	});

	it.each([
		["a content query, which Angular's metadata keeps", "projected"],
		["a field initialized with another function of @angular/core", "unrelated"],
		["a field without a call", "label"],
		["a method", "toggle"],
		["a name the class does not declare", "missing"]
	])("does not tell %s", (_name, member) => {
		expect.assertions(1);

		expect(isQuery(member)).toBe(false);
	});
});
