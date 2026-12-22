import { describe, expect, it } from "vitest";

import { selectorAttributes } from "./selector-attributes";

describe(selectorAttributes, () => {
	it.each([
		["an attribute selector", "[appTip]", ["appTip"]],
		["the alternatives of a selector, each name once", "[appTip], button[appTip][type=button]", ["appTip", "type"]],
		["no name of a :not() part", "form:not([ngNoForm]),[ngForm]", ["ngForm"]],
		["nothing for an element selector", "app-card", []]
	])("gives %s", (_name, selector, names) => {
		expect.assertions(1);

		expect([...selectorAttributes(selector)]).toStrictEqual(names);
	});
});
