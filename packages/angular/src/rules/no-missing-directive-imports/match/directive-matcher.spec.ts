import { CssSelector } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { importableDirective } from "../testing/importable-directive";
import { directiveMatcher } from "./directive-matcher";

const tip = importableDirective("Tip", "[appTip]");
const press = importableDirective("Press", "button[appPress]");
const directives = [tip, press];

/** The names of the directives whose selector matches `selector`. */
function matching(selector: string): string[] {
	const names: string[] = [];

	directiveMatcher(directives).match(CssSelector.parse(selector)[0] ?? new CssSelector(), (_css, directive) => {
		names.push(directive.name);
	});

	return names;
}

describe(directiveMatcher, () => {
	it.each([
		["by an attribute", "p[appTip]", ["Tip"]],
		["by an element and an attribute", "button[appPress]", ["Press"]],
		["nothing that the selector does not match in full", "p[appPress]", []]
	])("matches %s", (_name, selector, names) => {
		expect.assertions(1);

		expect(matching(selector)).toStrictEqual(names);
	});

	it("gives each alternative of a selector that matches", () => {
		expect.assertions(1);

		const alternatives: string[] = [];
		const form = importableDirective("Form", "form:not([ngNoForm]),[ngForm]");

		directiveMatcher([form]).match(CssSelector.parse("form[ngForm]")[0] ?? new CssSelector(), (css) => {
			alternatives.push(css.toString());
		});

		expect(alternatives).toStrictEqual(["form:not([ngNoForm])", "[ngForm]"]);
	});

	it("builds one matcher for the same directives", () => {
		expect.assertions(1);

		expect(directiveMatcher(directives)).toBe(directiveMatcher(directives));
	});
});
