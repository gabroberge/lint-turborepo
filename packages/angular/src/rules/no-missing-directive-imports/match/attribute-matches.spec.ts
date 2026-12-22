import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { directiveHosts } from "../template/directive-hosts";
import { importableDirective } from "../testing/importable-directive";
import { attributeMatches } from "./attribute-matches";

const directives = [
	importableDirective("Tip", "[appTip]"),
	importableDirective("Press", "button[appPress]"),
	importableDirective("Form", "form:not([ngNoForm]),[ngForm]"),
	importableDirective("Required", "[required][ngModel]"),
	importableDirective("Typed", "[type=submit]"),
	importableDirective("Card", "app-card")
];

/** Each directive matching the first host of `template`, with the attribute it matches through. */
function matchesOf(template: string): [string, string][] {
	const [host] = directiveHosts(parseTemplate(template, "component.html").nodes);
	if (host === undefined) {
		throw new Error(`${template} has no element`);
	}

	return attributeMatches(host, directives).map(({ attribute, directive }) => [directive.name, attribute.name]);
}

describe(attributeMatches, () => {
	it.each([
		["an attribute selector", "<p appTip></p>", [["Tip", "appTip"]]],
		["an attribute selector with an element", "<button appPress></button>", [["Press", "appPress"]]],
		["an alternative that requires an attribute", "<form ngForm></form>", [["Form", "ngForm"]]],
		["the attribute only a directive is meant for", "<input required ngModel>", [["Required", "ngModel"]]],
		["an ng-template", "<ng-template appTip></ng-template>", [["Tip", "appTip"]]]
	])("matches %s", (_name, template, matches) => {
		expect.assertions(1);

		expect(matchesOf(template)).toStrictEqual(matches);
	});

	it.each([
		["a selector that does not match in full", "<p appPress></p>"],
		["an alternative without attributes", "<form></form>"],
		["standard attributes only", "<input required>"],
		["an attribute value the selector does not require", '<button type="submit"></button>'],
		["an element selector", "<app-card></app-card>"],
		["a bound attribute", '<p [appTip]="a"></p>']
	])("does not match %s", (_name, template) => {
		expect.assertions(1);

		expect(matchesOf(template)).toStrictEqual([]);
	});
});
