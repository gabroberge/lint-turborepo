import {
	identifier,
	memberExpression,
	methodDefinition,
	privateIdentifier,
	propertyDefinition,
	stringLiteral,
	thisExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { classMemberName } from "./class-member-name";

describe(classMemberName, () => {
	it("names a field by its key", () => {
		expect.assertions(1);

		expect(classMemberName(propertyDefinition(identifier("router")))).toBe("router");
	});

	it("names a private field with its #", () => {
		expect.assertions(1);

		expect(classMemberName(propertyDefinition(privateIdentifier("router")))).toBe("#router");
	});

	it("names a method by its key", () => {
		expect.assertions(1);

		expect(classMemberName(methodDefinition(identifier("save")))).toBe("save");
	});

	it("names the property a member access reads", () => {
		expect.assertions(2);

		expect(classMemberName(memberExpression(thisExpression(), identifier("router")))).toBe("router");
		expect(classMemberName(memberExpression(thisExpression(), privateIdentifier("router")))).toBe("#router");
	});

	it("rejects a computed key", () => {
		expect.assertions(2);

		expect(classMemberName(propertyDefinition(identifier("router"), { computed: true }))).toBeNull();
		expect(
			classMemberName(memberExpression(thisExpression(), stringLiteral("router"), { computed: true }))
		).toBeNull();
	});

	it("rejects a literal key", () => {
		expect.assertions(1);

		expect(classMemberName(propertyDefinition(stringLiteral("router")))).toBeNull();
	});
});
