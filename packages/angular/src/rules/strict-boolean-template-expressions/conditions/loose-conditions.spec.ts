import { describe, expect, it } from "vitest";

import type { ComponentContext } from "../../../testing/component-context";
import { componentContext } from "../../../testing/component-context";
import { componentSource } from "../testing/component-source";
import { fixtureDir } from "../testing/fixture-dir";
import { looseConditions } from "./loose-conditions";

/** The template context of the component of the fixture project, written with `template` inline. */
function inlineContext(template: string): ComponentContext {
	return componentContext(componentSource(`template: \`${template}\``), `${fixtureDir}/component.ts`);
}

/** The loose conditions of `template`, each as the text the component file writes, its verdict and its type. */
function loose(template: string): string[][] {
	const { code, context } = inlineContext(template);

	return looseConditions(context).map((condition) => [
		code.slice(condition.span.start, condition.span.end),
		condition.verdict,
		condition.type
	]);
}

describe(looseConditions, { timeout: 60_000 }, () => {
	it.each([
		["a boolean", "@if (open()) {}"],
		["a string", "@if (title) {}"],
		["a number", "@if (total) {}"],
		["a nullable object", "@if (user; as current) {}"],
		["nullable strings that are not empty", "@if (kind) {}"],
		["an object or false", "@if (userOrFalse) {}"],
		["a nullable object from a pipe", "@if (user$ | async; as current) {}"],
		["a comparison", "@if (count() !== undefined) {}"],
		["a negation", "@if (!user) {}"],
		["any", "@if (anything) {}"],
		["unknown", "@if (mystery) {}"],
		["a type parameter without a constraint", "@if (generic) {}"],
		["an @else", "@if (open()) {} @else {}"]
	])("gives nothing for a condition on %s", (_name, template) => {
		expect.assertions(1);

		expect(loose(template)).toStrictEqual([]);
	});

	it.each([
		["a nullable boolean", "@if (maybeOpen()) {}", "maybeOpen()", "boolean | undefined"],
		["a nullable number", "@if (count()) {}", "count()", "number | undefined"],
		["a nullable string", "@if (name) {}", "name", "string | null"],
		["a string or a number", "@if (textOrCount) {}", "textOrCount", "string | number"],
		["a type parameter with a nullable constraint", "@if (bounded) {}", "bounded", "U"],
		["a nullable number from a pipe", "@if (count$ | async; as value) {}", "count$ | async", "number | null"],
		["a safe read of a nullable boolean", "@if (user?.admin) {}", "user?.admin", "boolean | undefined"]
	])("gives a condition on %s as ambiguous", (_name, template, text, type) => {
		expect.assertions(1);

		expect(loose(template)).toStrictEqual([[text, "ambiguous", type]]);
	});

	it("lists the falsy values of an ambiguous condition", () => {
		expect.assertions(1);

		const { context } = inlineContext("@if (count()) {}");

		expect(looseConditions(context)).toMatchObject([{ falsy: "for `null` or `undefined`, and for `0` or `NaN`" }]);
	});

	it.each([
		["an object", "@if (owner) {}", "owner", "User"],
		["an array", "@if (users) {}", "users", "User[]"],
		["a signal that is not called", "@if (open) {}", "open", "WritableSignal<boolean>"]
	])("gives a condition on %s as always truthy", (_name, template, text, type) => {
		expect.assertions(1);

		expect(loose(template)).toStrictEqual([[text, "alwaysTruthy", type]]);
	});

	it("gives a condition on null as always falsy", () => {
		expect.assertions(1);

		expect(loose("@if (nothing) {}")).toStrictEqual([["nothing", "alwaysFalsy", "null"]]);
	});

	it.each([
		["an @else if", "@if (open()) {} @else if (count()) {}"],
		["a when trigger of a @defer", "@defer (when count()) {}"],
		["a prefetch when trigger of a @defer", "@defer (on idle; prefetch when count()) {}"],
		["the test of a ternary", "{{ count() ? 1 : 2 }}"],
		["the operand of a negation", "{{ !count() }}"],
		["the left operand of &&", "{{ count() && title }}"],
		["the left operand of ||", "{{ count() || title }}"],
		["the right operand of a && that is a condition", "@if (open() && count()) {}"],
		["the right operand of a || that is a condition", "{{ (open() || count()) ? 1 : 2 }}"],
		["a parenthesized condition", "@if ((count())) {}"],
		["a property binding", '<p [hidden]="!count()"></p>'],
		["an event binding", '<button (click)="count() && save()"></button>'],
		["the track expression of a @for", "@for (item of users; track count() || item) {}"],
		["a condition bound to NgIf", '<p *ngIf="count()"></p>'],
		["a condition bound to NgIf on an <ng-template>", '<ng-template [ngIf]="count()"></ng-template>'],
		[
			"a condition bound to NgIf with an alias",
			'<p *ngIf="count() as value; else other"></p><ng-template #other />'
		]
	])("judges %s", (_name, template) => {
		expect.assertions(1);

		expect(loose(template)).toStrictEqual([["count()", "ambiguous", "number | undefined"]]);
	});

	it.each([
		["the right operand of a && that is no condition", "{{ open() && count() }}"],
		["the right operand of a ||", "{{ title || count() }}"],
		["the operands of ??", "{{ count() ?? name }}"],
		["the branches of a ternary", "{{ open() ? count() : name }}"],
		["an interpolation", "{{ count() }}"],
		["the other inputs of NgIf", '<p *ngIf="open(); else other"></p><ng-template #other />'],
		["a class binding", '<p [class.active]="count()"></p>'],
		["the expression of a @switch", "@switch (count()) { @case (1) {} }"]
	])("does not judge %s", (_name, template) => {
		expect.assertions(1);

		expect(loose(template)).toStrictEqual([]);
	});

	it("gives each operand of the conditions a condition is made of", () => {
		expect.assertions(1);

		expect(loose("@if ((count() || name) && owner) {}")).toStrictEqual([
			["count()", "ambiguous", "number | undefined"],
			["name", "ambiguous", "string | null"],
			["owner", "alwaysTruthy", "User"]
		]);
	});

	it("gives once an operand that is a condition in two ways", () => {
		expect.assertions(1);

		expect(loose("@if (count() && open()) {}")).toHaveLength(1);
	});

	it("gives once a condition of an element with a structural directive", () => {
		expect.assertions(1);

		expect(loose('<p *ngIf="open()" [hidden]="!count()"></p>')).toHaveLength(1);
	});

	it("judges a condition by the type the template narrowed it to", () => {
		expect.assertions(1);

		expect(loose("@if (user) { {{ user && user.name }} }")).toStrictEqual([["user", "alwaysTruthy", "User"]]);
	});
});
