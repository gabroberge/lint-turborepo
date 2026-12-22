import type { PropertyName } from "typescript";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { classFrom } from "../class/class-from";
import { propertyName } from "./property-name";

function memberName(member: string): PropertyName {
	const [declared] = classFrom(ts, `class Dto { ${member}; }`).members;
	if (declared?.name === undefined) {
		throw new Error("memberName: expected a named member");
	}

	return declared.name;
}

describe(propertyName, () => {
	it.each([
		["an identifier", "field", "field"],
		["a string literal", '"quoted field"', "quoted field"],
		["a numeric literal", "1", "1"]
	])("returns the text of %s", (_kind, member, expected) => {
		expect.assertions(1);

		expect(propertyName(ts, memberName(member))).toBe(expected);
	});

	it("returns null for a private name", () => {
		expect.assertions(1);

		expect(propertyName(ts, memberName("#field"))).toBeNull();
	});

	it("returns computed for a computed name", () => {
		expect.assertions(1);

		expect(propertyName(ts, memberName("[key]"))).toBe("computed");
	});
});
