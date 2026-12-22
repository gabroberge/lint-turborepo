import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { WriteCollector } from "./write-collector";

/** What a collector gathers from every node of `template`: the number of its calls and the names of its member reads. */
function collected(template: string): { calls: number; reads: string[] } {
	const collector = new WriteCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return { calls: collector.calls.length, reads: collector.reads.map((read) => read.name) };
}

describe(WriteCollector, () => {
	it.each([
		["an interpolation", "{{ label }}", 0, ["label"]],
		["a call, whose callee is not a read", "{{ save() }}", 1, []],
		["a read on the result of a call", "{{ user().name }}", 1, ["name"]],
		["the receiver of a call", "{{ counter.set(1) }}", 1, ["counter"]],
		["a property binding", '<p [title]="label"></p>', 0, ["label"]],
		["a two-way binding", '<input [(value)]="name" />', 0, ["name"]],
		["a block", "@if (open) { {{ count }} }", 0, ["open", "count"]],
		["a @let", "@let total = count;", 0, ["count"]],
		["the arguments of a call", "{{ format(count) }}", 1, ["count"]]
	])("collects what renders %s", (_name, template, calls, reads) => {
		expect.assertions(1);

		expect(collected(template)).toStrictEqual({ calls, reads });
	});

	it("collects nothing from the handler of an event binding", () => {
		expect.assertions(1);

		expect(collected('<button (click)="counter.set(count); save()">{{ label }}</button>')).toStrictEqual({
			calls: 0,
			reads: ["label"]
		});
	});
});
