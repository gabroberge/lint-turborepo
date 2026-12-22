import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { ReadCollector } from "./read-collector";

/** The names of the reads a collector gathers from every node of `template`. */
function collected(template: string): string[] {
	const collector = new ReadCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector.reads.map((read) => read.name);
}

describe(ReadCollector, () => {
	it.each([
		["an interpolation", "{{ count }}", ["count"]],
		["a read, then the read it is made on", "{{ state.user?.name }}", ["name", "user", "state"]],
		["a property binding", '<p [title]="label"></p>', ["label"]],
		["a two-way binding", '<input [(value)]="name" />', ["name"]],
		["a block", "@if (open) { {{ count }} }", ["open", "count"]],
		["a @let", "@let total = count;", ["count"]],
		["the callee and the arguments of a call", "{{ format(count) }}", ["format", "count"]]
	])("collects the reads of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(collected(template)).toStrictEqual(expected);
	});

	it("collects no read from the handler of an event binding", () => {
		expect.assertions(1);

		expect(collected('<button (click)="count = count + step; save()">{{ label }}</button>')).toStrictEqual([
			"label"
		]);
	});
});
