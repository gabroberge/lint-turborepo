import { describe, expect, it } from "vitest";

import { parseBinding } from "../template/parse-binding";
import { hostCall } from "../testing/host-call";
import { hostTemplate } from "../testing/host-template";
import { typeText } from "../testing/type-text";
import { expressionType } from "./expression-type";

/** The type of the callee of the first call in `template`. */
function calleeType(template: string): string | null {
	const { callee, scope } = hostCall(template);

	return typeText(expressionType(callee, scope));
}

describe(expressionType, () => {
	it.each([
		["a property read", "{{ format() }}", "() => string"],
		["a safe property read", "{{ maybe?.count() }}", "() => number"],
		["a keyed read", "{{ items[0]() }}", "Item"],
		["a call, as what it returns", "{{ make()() }}", "Store"],
		["a non-null assertion, as its operand", "{{ maybe!() }}", "Store | undefined"],
		["parentheses", "{{ (store)() }}", "Store"]
	])("types %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(calleeType(template)).toBe(expected);
	});

	it("types a parsed binding", () => {
		expect.assertions(1);

		expect(typeText(expressionType(parseBinding("store", "host.html"), hostTemplate("").scope))).toBe("Store");
	});

	it("gives null for another expression", () => {
		expect.assertions(1);

		expect(calleeType("{{ 'text'() }}")).toBeNull();
	});
});
