import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { queriedReference } from "./queried-reference";

/** The reference that the member of the `Queries` class of the fixture queries. */
function referenceOf(member: string): string | null {
	const checker = fixtureProgram().compiler.getCurrentProgram().getTypeChecker();

	return queriedReference(checker, fixtureClass("queries.ts", "Queries"), member);
}

describe(queriedReference, { timeout: 60_000 }, () => {
	it.each([
		["viewChild()", "single", "single"],
		["viewChild.required(), whatever the field is named", "needed", "anchor"],
		["viewChild() under another import name", "aliased", "aliased"],
		["viewChild() with a template literal", "unsubstituted", "unsubstituted"]
	])("gives the reference of %s", (_name, member, expected) => {
		expect.assertions(1);

		expect(referenceOf(member)).toBe(expected);
	});

	it.each([
		["a query with a `read` option", "withRead"],
		["a query with another option", "withDebugName"],
		["a query of a type", "byType"],
		["a plural query", "plural"],
		["a content query", "content"],
		["a decorated query", "decorated"],
		["a function named viewChild that another module declares", "local"],
		["another function of @angular/core", "unrelated"],
		["a field without a call", "label"],
		["a method", "describe"],
		["a name the class does not declare", "missing"]
	])("gives nothing for %s", (_name, member) => {
		expect.assertions(1);

		expect(referenceOf(member)).toBeNull();
	});
});
