import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateCalls } from "./template-calls";

/** The kinds of the calls of the template, in visiting order. */
function kindsOf(template: string): string[] {
	return templateCalls(parseTemplate(template, "component.ts").nodes).map((call) => call.constructor.name);
}

describe(templateCalls, () => {
	it.each([
		["a call", "{{ f() }}", ["Call"]],
		["a safe call", "{{ f?.() }}", ["SafeCall"]],
		["a tagged template", "{{ f`text` }}", ["TaggedTemplateLiteral"]],
		["the outer call before the calls of its callee", "{{ f()() }}", ["Call", "Call"]],
		["a call of an event handler", '<button (click)="f()"></button>', ["Call"]]
	])("collects %s", (_name, template, kinds) => {
		expect.assertions(1);

		expect(kindsOf(template)).toStrictEqual(kinds);
	});

	it("collects from the `track` expression of a `@for`", () => {
		expect.assertions(1);

		expect(kindsOf("@for (item of items; track id(item)) {}")).toStrictEqual(["Call"]);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(1);

		expect(templateCalls([])).toStrictEqual([]);
	});
});
