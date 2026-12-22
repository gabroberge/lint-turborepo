import type { PropertyRead } from "@angular/compiler";
import { CombinedRecursiveAstVisitor, parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { visitTemplate } from "./visit-template";

class ReadNames extends CombinedRecursiveAstVisitor {
	public readonly names: string[] = [];

	public override visitPropertyRead(ast: PropertyRead, context: unknown): void {
		this.names.push(ast.name);
		super.visitPropertyRead(ast, context);
	}
}

/** The names of the properties a visitor reads in `template`, in visiting order. */
function readNames(template: string): string[] {
	const visitor = new ReadNames();

	visitTemplate(visitor, parseTemplate(template, "component.html").nodes);

	return visitor.names;
}

describe(visitTemplate, () => {
	it.each([
		["an interpolation", "{{ title }}", ["title"]],
		["a property binding, then the content of its element", '<p [title]="tip">{{ label }}</p>', ["tip", "label"]],
		["an event binding", '<button (click)="save">Save</button>', ["save"]],
		["an @if condition, then its content", "@if (visible) { {{ label }} }", ["visible", "label"]],
		["a @switch expression, then its cases", "@switch (mode) { @case (compact) { } }", ["mode", "compact"]],
		["a @defer trigger", "@defer (when ready) { }", ["ready"]],
		["a @let value", "@let heading = title;", ["title"]],
		["every node", "{{ title }}<p>{{ label }}</p>", ["title", "label"]]
	])("visits the expression of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(readNames(template)).toStrictEqual(expected);
	});

	it("visits the track expression of a @for, after the nodes", () => {
		expect.assertions(1);

		expect(readNames("@for (item of items; track key) { {{ label }} } {{ title }}")).toStrictEqual([
			"items",
			"label",
			"title",
			"key"
		]);
	});

	it("visits the track expression of a @for nested in another node", () => {
		expect.assertions(1);

		expect(readNames("@if (visible) { @for (item of items; track key) { } }")).toStrictEqual([
			"visible",
			"items",
			"key"
		]);
	});

	it("visits nothing without nodes", () => {
		expect.assertions(1);

		expect(readNames("")).toStrictEqual([]);
	});
});
