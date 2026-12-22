import { parseTemplate, TmplAstElement, TmplAstTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { directiveSpan } from "./directive-span";

/** The text in which the first node of `template` names the directive that matches it by `selector`. */
function named(template: string, selector: string | null): string | null {
	const [host] = parseTemplate(template, "card.html").nodes;
	if (!(host instanceof TmplAstElement) && !(host instanceof TmplAstTemplate)) {
		return null;
	}

	const span = directiveSpan(host, selector);

	return template.slice(span.start, span.end);
}

describe(directiveSpan, () => {
	it.each([
		["an attribute", '<p class="a" appTip="x"></p>', "[appTip]", "appTip"],
		["a property binding", '<p [appTip]="text"></p>', "[appTip]", "appTip"],
		["an event binding", '<p (appTip)="save()"></p>', "[appTip]", "appTip"],
		["an attribute of a structural directive", '<p *appShow="visible"></p>', "[appShow]", "appShow"],
		["an attribute of an <ng-template>", '<ng-template [appShow]="visible"></ng-template>', "[appShow]", "appShow"],
		["the attribute of any of its selectors", "<a appLink></a>", "button[appButton], a[appLink]", "appLink"],
		["the first of its attributes", "<p appTip tipText></p>", "[tipText][appTip]", "appTip"]
	])("gives %s that the selector matches", (_name, template, selector, expected) => {
		expect.assertions(1);

		expect(named(template, selector)).toBe(expected);
	});

	it.each([
		["a selector of an element", '<app-card class="a"></app-card>', "app-card", "app-card"],
		["a selector of attributes the host does not write", "<app-card></app-card>", "app-card[size]", "app-card"],
		["no selector", "<app-card></app-card>", null, "app-card"],
		["a self-closing element", "<app-card />", "app-card", "app-card"],
		["an <ng-template>", "<ng-template></ng-template>", "ng-template", "ng-template"],
		["the element of a structural directive", '<p *appShow="visible"></p>', "[other]", "p"]
	])("gives the tag name for %s", (_name, template, selector, expected) => {
		expect.assertions(1);

		expect(named(template, selector)).toBe(expected);
	});
});
