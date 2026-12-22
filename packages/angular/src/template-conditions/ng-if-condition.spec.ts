import { lines } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import type { TemplateContext } from "../workspace";
import { sharedWorkspace } from "../workspace";
import { ngIfCondition } from "./ng-if-condition";
import { templateConditions } from "./template-conditions";

const COMPONENT_FILE = fileURLToPath(new URL("../../fixtures/template-conditions/component.ts", import.meta.url));

/** The text of the condition each property binding of `template` gives `NgIf`, or `null` for one that gives none. */
function bound(template: string): (string | null)[] {
	const code = component(template);

	return contexts(code).flatMap((context) =>
		templateConditions(context.nodes).inputs.map((input) => {
			const condition = ngIfCondition(context, input);
			if (condition === null) {
				return null;
			}

			return code.slice(condition.sourceSpan.start, condition.sourceSpan.end);
		})
	);
}

/** A component that imports `NgIf`, with `template` inline. */
function component(template: string): string {
	return lines(
		'import { NgIf } from "@angular/common";',
		'import { Component, signal } from "@angular/core";',
		`@Component({ imports: [NgIf], selector: "app-root", template: \`${template}\` })`,
		"export class AppComponent {",
		"	readonly open = signal(false);",
		"	readonly count = signal<number | undefined>(1);",
		"	user: { name: string } | undefined;",
		"}"
	);
}

/** The template contexts of `code`, linted as the component file of the fixture project. */
function contexts(code: string): TemplateContext[] {
	return sharedWorkspace().templateContexts(COMPONENT_FILE, code);
}

/** A component that does not import `NgIf`, with a directive of its own that takes an `ngIf` input. */
const LOOK_ALIKE = lines(
	'import { Component, Directive, input } from "@angular/core";',
	'@Directive({ selector: "[ngIf]" })',
	"export class NgIf {",
	"	readonly ngIf = input<unknown>();",
	"}",
	'@Component({ imports: [NgIf], selector: "app-root", template: `<p [ngIf]="count"></p>` })',
	"export class AppComponent {",
	"	count: number | undefined;",
	"}"
);

describe(ngIfCondition, { timeout: 60_000 }, () => {
	it("gives the condition of a structural NgIf", () => {
		expect.assertions(1);

		expect(bound('<p *ngIf="count()"></p>')).toStrictEqual(["count()"]);
	});

	it("gives the condition of an NgIf on an <ng-template>", () => {
		expect.assertions(1);

		expect(bound('<ng-template [ngIf]="open() && user"></ng-template>')).toStrictEqual(["open() && user"]);
	});

	it("gives nothing for the other inputs of NgIf", () => {
		expect.assertions(1);

		expect(bound('<p *ngIf="open(); else other"></p><ng-template #other />')).toStrictEqual(["open()", null]);
	});

	it("gives nothing for a binding to the element", () => {
		expect.assertions(1);

		expect(bound('<p [hidden]="open()"></p>')).toStrictEqual([null]);
	});

	it("gives nothing for the `ngIf` input of another directive", () => {
		expect.assertions(1);

		const conditions = contexts(LOOK_ALIKE).flatMap((context) =>
			templateConditions(context.nodes).inputs.map((input) => ngIfCondition(context, input))
		);

		expect(conditions).toStrictEqual([null]);
	});
});
