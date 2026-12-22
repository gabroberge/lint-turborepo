import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { PropertyReadCollector } from "./property-read-collector";

/** The names of the reads a collector gathers from every node of `template`. */
function collected(template: string): string[] {
	const collector = new PropertyReadCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector.reads.map((read) => read.name);
}

describe(PropertyReadCollector, () => {
	it.each([
		["an interpolation", "{{ count }}", ["count"]],
		["a read, then the read it is made on", "{{ state.user.name }}", ["name", "user", "state"]],
		["a safe read", "{{ user?.name }}", ["name", "user"]],
		["a property binding", '<p [title]="label"></p>', ["label"]],
		["an event binding", '<button (click)="save">Save</button>', ["save"]],
		["a block", "@if (open) { {{ count }} }", ["open", "count"]]
	])("collects the reads of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(collected(template)).toStrictEqual(expected);
	});

	it("collects nothing from a template without a read", () => {
		expect.assertions(1);

		expect(collected("<p>Orders</p>")).toStrictEqual([]);
	});
});
