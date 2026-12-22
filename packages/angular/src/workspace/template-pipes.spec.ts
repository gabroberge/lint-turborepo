import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templatePipes } from "./template-pipes";

/** The names of the pipes of `template`, in collecting order. */
function pipeNames(template: string): string[] {
	return templatePipes(parseTemplate(template, "component.ts").nodes).map((pipe) => pipe.name);
}

describe(templatePipes, () => {
	it.each([
		["an interpolation", "{{ title | label }}", ["label"]],
		["a property binding", '<p [title]="title | label"></p>', ["label"]],
		["an @if condition", "@if (user$ | async; as user) {}", ["async"]],
		[
			"an @for collection, then its track",
			"@for (item of items$ | async; track item | label) {}",
			["async", "label"]
		],
		["a @let value", "@let total = total$ | async;", ["async"]],
		["a structural directive", '<p *ngIf="user$ | async as user"></p>', ["async"]],
		["a chain, the last applied first", "{{ title | label | uppercase }}", ["uppercase", "label"]],
		["a pipe, then the pipe in its argument", "{{ created | date: (format | label) }}", ["date", "label"]],
		["every node", "{{ title | label }}<p>{{ total$ | async }}</p>", ["label", "async"]]
	])("collects the pipes of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(pipeNames(template)).toStrictEqual(expected);
	});

	it("gives no pipe for a template without one", () => {
		expect.assertions(1);

		expect(pipeNames("{{ title || label }}")).toStrictEqual([]);
	});

	it("gives no pipe without nodes", () => {
		expect.assertions(1);

		expect(templatePipes([])).toStrictEqual([]);
	});
});
