import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateBindings } from "./template-bindings";

/** The names of the bindings of the template, in visiting order. */
function namesOf(template: string): string[] {
	return templateBindings(parseTemplate(template, "component.ts").nodes).map((binding) => binding.name);
}

describe(templateBindings, () => {
	it.each([
		["a property binding", '<app-card [title]="a" />', ["title"]],
		["a two-way binding", '<app-card [(open)]="a" />', ["open"]],
		[
			"a class, an attribute and a style binding",
			'<p [class.a]="a" [attr.b]="b" [style.width]="c"></p>',
			["a", "b", "width"]
		],
		["the attributes of a structural directive", '<p *appWhen="a; else b"></p>', ["appWhen", "appWhenElse"]],
		["a binding of an `ng-template`", '<ng-template [appWhen]="a"></ng-template>', ["appWhen"]],
		["a binding inside a block", '@if (a) { <app-card [title]="b" /> }', ["title"]]
	])("collects %s", (_name, template, names) => {
		expect.assertions(1);

		expect(namesOf(template)).toStrictEqual(names);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(1);

		expect(templateBindings([])).toStrictEqual([]);
	});
});
