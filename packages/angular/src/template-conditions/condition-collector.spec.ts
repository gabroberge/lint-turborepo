import type { AST } from "@angular/compiler";
import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { ConditionCollector } from "./condition-collector";

function collect(template: string): ConditionCollector {
	const collector = new ConditionCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector;
}

/** The text that `template` writes for each condition it collects. */
function conditions(template: string): string[] {
	return collect(template).conditions.map((condition: AST) =>
		template.slice(condition.sourceSpan.start, condition.sourceSpan.end)
	);
}

describe(ConditionCollector, () => {
	it.each([
		["the condition of an @if", "@if (open) {}", ["open"]],
		["the condition of an @else if, and none for an @else", "@if (a) {} @else if (b) {} @else {}", ["a", "b"]],
		["the condition of a when trigger", "@defer (when ready) {}", ["ready"]],
		[
			"the conditions of the prefetch and hydrate triggers",
			"@defer (on idle; prefetch when near; hydrate when seen) {}",
			["seen", "near"]
		],
		["the test of a ternary", "{{ open ? yes : no }}", ["open"]],
		["the operand of a negation", "{{ !open }}", ["open"]],
		["the operand of each negation", "{{ !!open }}", ["!open", "open"]],
		["the left operand of &&", "{{ a && b }}", ["a"]],
		["the left operand of ||", "{{ a || b }}", ["a"]],
		["the left operand of each of a chain", "{{ a && b && c }}", ["a && b", "a"]],
		["the conditions of a handler", '<button (click)="open && save()"></button>', ["open"]],
		["the conditions of nested nodes", "<p>@if (a) { {{ b ? 1 : 2 }} }</p>", ["a", "b"]]
	])("collects %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(conditions(template)).toStrictEqual(expected);
	});

	it.each([
		["??", "{{ a ?? b }}"],
		["a comparison", "{{ a === b }}"],
		["an arithmetic operator", "{{ a + b }}"],
		["a unary minus", "{{ -a }}"],
		["an on trigger", "@defer (on idle) {}"],
		["an @switch", "@switch (a) { @case (1) {} }"],
		["an @for", "@for (item of items; track item) {}"]
	])("collects no condition from %s", (_name, template) => {
		expect.assertions(1);

		expect(conditions(template)).toStrictEqual([]);
	});

	it("collects the property bindings, those of a structural directive included", () => {
		expect.assertions(1);

		const { inputs } = collect('<p *ngIf="open; else other"></p><b [title]="name" class="a" (click)="save()"></b>');

		expect(inputs.map((input) => input.name)).toStrictEqual(["ngIf", "ngIfElse", "title"]);
	});
});
