import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { ComponentContext } from "../../../testing/component-context";
import { componentContext } from "../../../testing/component-context";
import { templateConditions } from "../template/template-conditions";
import { componentSource } from "../testing/component-source";
import { fixtureDir } from "../testing/fixture-dir";
import { templateContexts } from "../testing/template-contexts";
import { ngIfCondition } from "./ng-if-condition";

/** The text of the condition each property binding of `template` gives `NgIf`, or `null` for one that gives none. */
function bound(template: string): (string | null)[] {
	const { code, context } = inlineContext(template);

	return templateConditions(context.nodes).inputs.map((input) => {
		const condition = ngIfCondition(context, input);
		if (condition === null) {
			return null;
		}

		return code.slice(condition.sourceSpan.start, condition.sourceSpan.end);
	});
}

/** The template context of the component of the fixture project, written with `template` inline. */
function inlineContext(template: string): ComponentContext {
	return componentContext(componentSource(`template: \`${template}\``), `${fixtureDir}/component.ts`);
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

		const conditions = templateContexts("component.ts", LOOK_ALIKE).flatMap((context) =>
			templateConditions(context.nodes).inputs.map((input) => ngIfCondition(context, input))
		);

		expect(conditions).toStrictEqual([null]);
	});
});
