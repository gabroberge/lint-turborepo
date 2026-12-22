import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateInvocations } from "./template-invocations";

/** The kind and the number of arguments of each invocation of the template, in visiting order. */
function shapesOf(template: string): string[] {
	return templateInvocations(parseTemplate(template, "component.ts").nodes).map(
		(invocation) => `${invocation.node.constructor.name}:${String(invocation.arguments.length)}`
	);
}

describe(templateInvocations, () => {
	it.each([
		["a call", "{{ save(a, b) }}", ["Call:2"]],
		["a safe call", "{{ save?.(a) }}", ["SafeCall:1"]],
		["a pipe with its value", "{{ a | money: b }}", ["BindingPipe:2"]],
		["a call of an event handler", '<button (click)="save(a)"></button>', ["Call:1"]]
	])("collects %s", (_name, template, shapes) => {
		expect.assertions(1);

		expect(shapesOf(template)).toStrictEqual(shapes);
	});

	it("collects from the `track` expression of a `@for`", () => {
		expect.assertions(1);

		expect(shapesOf("@for (item of items; track id(item)) {}")).toStrictEqual(["Call:1"]);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(1);

		expect(templateInvocations([])).toStrictEqual([]);
	});
});
