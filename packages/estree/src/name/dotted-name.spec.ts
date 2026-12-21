import {
	callExpression,
	identifier,
	memberExpression,
	privateIdentifier,
	stringLiteral,
	thisExpression
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { dottedName } from "./dotted-name";

const input = identifier("input");

describe(dottedName, () => {
	it("names an identifier", () => {
		expect.assertions(1);

		expect(dottedName(input)).toBe("input");
	});

	it("names a dotted member of an identifier with its object", () => {
		expect.assertions(1);

		expect(dottedName(memberExpression(input, identifier("required")))).toBe("input.required");
	});

	it.each([
		["a deeper chain", memberExpression(memberExpression(input, identifier("a")), identifier("b"))],
		["a computed access", memberExpression(input, stringLiteral("required"), { computed: true })],
		["a private name", memberExpression(thisExpression(), privateIdentifier("input"))],
		["a member of this", memberExpression(thisExpression(), identifier("input"))],
		["a call", callExpression(input)]
	])("rejects %s", (_case, expression) => {
		expect.assertions(1);

		expect(dottedName(expression)).toBeNull();
	});
});
