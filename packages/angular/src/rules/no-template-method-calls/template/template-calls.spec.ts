import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { callTexts } from "../testing/call-texts";
import { templateCalls } from "./template-calls";

/** The source of each call of `template`, in collecting order. */
function calls(template: string): string[] {
	return callTexts(template, templateCalls(parseTemplate(template, "component.ts").nodes));
}

describe(templateCalls, () => {
	it.each([
		["an interpolation", "{{ title() }}", ["title()"]],
		["a property binding", '<p [title]="label()"></p>', ["label()"]],
		["an @if condition", "@if (isValid()) {}", ["isValid()"]],
		["a @let value", "@let total = sum();", ["sum()"]],
		["an @for collection, then its track", "@for (item of items(); track key(item)) {}", ["items()", "key(item)"]],
		["every node", "{{ title() }}<p>{{ label() }}</p>", ["title()", "label()"]]
	])("collects the calls of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(calls(template)).toStrictEqual(expected);
	});

	it("skips the calls of event bindings", () => {
		expect.assertions(1);

		expect(calls('<button (click)="save()"></button>')).toStrictEqual([]);
	});

	it("gives no call without nodes", () => {
		expect.assertions(1);

		expect(templateCalls([])).toStrictEqual([]);
	});
});
