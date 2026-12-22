import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { AliasCollector } from "./alias-collector";

/** The text that `template` writes for each condition with an alias it collects. */
function aliased(template: string): string[] {
	const collector = new AliasCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector.conditions.map((condition) =>
		template.slice(condition.sourceSpan.start, condition.sourceSpan.end)
	);
}

describe(AliasCollector, () => {
	it.each([
		["an @if with as", "@if (user; as current) {}", ["user"]],
		["an @else if with as", "@if (a) {} @else if (user; as current) {}", ["user"]],
		["a nested @if with as", "<p>@if (a) { @if (user; as current) {} }</p>", ["user"]],
		["NgIf with as", '<p *ngIf="user as current"></p>', ["user"]],
		["NgIf with let", '<p *ngIf="user; let current"></p>', ["user"]],
		["NgIf on an <ng-template> with let-", '<ng-template [ngIf]="user" let-current></ng-template>', ["user"]]
	])("collects the condition of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(aliased(template)).toStrictEqual(expected);
	});

	it.each([
		["an @if", "@if (user) {}"],
		["NgIf", '<p *ngIf="user"></p>'],
		["NgIf with an else template only", '<p *ngIf="user; else other"></p><ng-template #other />'],
		["a template variable of another directive", '<p *ngFor="let item of items"></p>']
	])("collects nothing from %s", (_name, template) => {
		expect.assertions(1);

		expect(aliased(template)).toStrictEqual([]);
	});
});
