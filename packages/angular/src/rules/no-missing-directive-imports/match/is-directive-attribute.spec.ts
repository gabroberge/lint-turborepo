import { describe, expect, it } from "vitest";

import { isDirectiveAttribute } from "./is-directive-attribute";

describe(isDirectiveAttribute, () => {
	it.each([
		["an attribute the DOM does not know", "a", "routerLink"],
		["an attribute the DOM does not know on a custom element", "app-card", "appTip"]
	])("tells %s", (_name, tagName, attribute) => {
		expect.assertions(1);

		expect(isDirectiveAttribute(tagName, attribute)).toBe(true);
	});

	it.each([
		["a standard attribute of the element", "input", "required"],
		["a standard attribute in another case than its property", "input", "minlength"],
		["a global attribute", "p", "title"],
		["class", "p", "class"],
		["style", "p", "style"],
		["role", "p", "role"],
		["ngProjectAs", "p", "ngProjectAs"],
		["i18n", "p", "i18n"],
		["an i18n- attribute", "p", "i18n-title"],
		["a data- attribute", "p", "data-tip"],
		["an aria- attribute", "p", "aria-label"]
	])("does not tell %s", (_name, tagName, attribute) => {
		expect.assertions(1);

		expect(isDirectiveAttribute(tagName, attribute)).toBe(false);
	});
});
