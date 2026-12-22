import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { PlusCollector } from "./plus-collector";

/** The text that `template` writes for each `+` it collects. */
function pluses(template: string): string[] {
	const collector = new PlusCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector.pluses.map(({ sourceSpan }) => template.slice(sourceSpan.start, sourceSpan.end));
}

describe(PlusCollector, () => {
	it.each([
		["a text interpolation", "{{ a + b }}", ["a + b"]],
		["each operation of a chain", "{{ a + b + c }}", ["a + b + c", "a + b"]],
		["a property binding", '<p [title]="a + b"></p>', ["a + b"]],
		["an event handler", '<button (click)="total = total + step"></button>', ["total + step"]],
		["a block", "@if (a + b) {}", ["a + b"]]
	])("collects %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(pluses(template)).toStrictEqual(expected);
	});

	it.each([
		["a subtraction", "{{ a - b }}"],
		["a multiplication", "{{ a * b }}"],
		["a unary plus", "{{ +a }}"],
		["a comparison", "{{ a === b }}"]
	])("collects nothing from %s", (_name, template) => {
		expect.assertions(1);

		expect(pluses(template)).toStrictEqual([]);
	});
});
