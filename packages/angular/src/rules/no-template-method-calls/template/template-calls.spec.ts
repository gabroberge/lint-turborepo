import { TmplAstLetDeclaration } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { callTexts } from "../testing/call-texts";
import { templateCalls } from "./template-calls";

describe(templateCalls, () => {
	it.each([
		["an interpolation", "{{ title() }}", ["title()"]],
		["a property binding", '<p [title]="title()"></p>', ["title()"]],
		["an interpolated attribute", '<p title="{{ title() }}"></p>', ["title()"]],
		["an @if condition", "@if (isValid()) { <p></p> }", ["isValid()"]],
		[
			"an @for collection and its track",
			"@for (item of items(); track key(item)) { <p></p> }",
			["items()", "key(item)"]
		],
		["a @let value", "@let total = sum(); <p>{{ total }}</p>", ["sum()"]]
	])("collects the calls of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(callTexts(template, templateCalls(template, "component.ts").calls)).toStrictEqual(expected);
	});

	it("keeps the offsets of an interpolation that follows collapsible whitespace", () => {
		expect.assertions(1);

		const template = '<p></p>\n\n\t{{ select("") }}';

		expect(callTexts(template, templateCalls(template, "component.ts").calls)).toStrictEqual(['select("")']);
	});

	it("skips event bindings", () => {
		expect.assertions(1);

		const template = '<button (click)="save()">{{ label() }}</button>';

		expect(callTexts(template, templateCalls(template, "component.ts").calls)).toStrictEqual(["label()"]);
	});

	it("collects nothing from a template that does not parse", () => {
		expect.assertions(1);

		expect(templateCalls("@if (isValid() { <p></p> }", "component.ts").calls).toStrictEqual([]);
	});

	it("binds the names the template declares", () => {
		expect.assertions(1);

		const { bound, calls } = templateCalls("@let greet = current(); {{ greet() }}", "component.ts");

		expect(
			calls.map((call) => bound.getExpressionTarget(call.receiver) instanceof TmplAstLetDeclaration)
		).toStrictEqual([false, true]);
	});
});
