import { describe, expect, it } from "vitest";

import { parseExpression } from "../../../testing/parse-expression";
import { isMemberRead } from "./member-read";

describe(isMemberRead, () => {
	it.each([
		["a property read", "a.b"],
		["a safe property read", "a?.b"],
		["a keyed read", "a[b]"],
		["a safe keyed read", "a?.[b]"]
	])("tells %s", (_name, source) => {
		expect.assertions(1);

		expect(isMemberRead(parseExpression(source))).toBe(true);
	});

	it.each([
		["a call", "a.b()"],
		["a literal", "1"],
		["a non-null assertion", "a.b!"]
	])("does not tell %s", (_name, source) => {
		expect.assertions(1);

		expect(isMemberRead(parseExpression(source))).toBe(false);
	});
});
