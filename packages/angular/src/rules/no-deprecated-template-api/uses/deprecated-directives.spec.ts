import { describe, expect, it } from "vitest";

import { templateApiUses } from "../template/template-api-uses";
import { inlineUses } from "../testing/inline-uses";
import { deprecatedDirectives } from "./deprecated-directives";

function directives(template: string): ReturnType<typeof inlineUses> {
	return inlineUses(template, (context) =>
		templateApiUses(context.nodes).hosts.flatMap((host) => deprecatedDirectives(context, host))
	);
}

describe(deprecatedDirectives, { timeout: 60_000 }, () => {
	it("gives a deprecated component at the tag name it matches", () => {
		expect.assertions(1);

		expect(directives("<app-old-card></app-old-card>")).toStrictEqual([
			["The component `OldCard`", "Use `app-card` instead.", "app-old-card"]
		]);
	});

	it("gives a deprecated directive at the attribute it matches", () => {
		expect.assertions(1);

		expect(directives('<p appOldTip="x"></p><p [appOldTip]="legacy"></p>')).toStrictEqual([
			["The directive `OldTip`", "Use `appTip` instead.", "appOldTip"],
			["The directive `OldTip`", "Use `appTip` instead.", "appOldTip"]
		]);
	});

	it("gives a deprecated structural directive at the attribute it matches", () => {
		expect.assertions(1);

		expect(directives('<p *appShow="true"></p>')).toStrictEqual([
			["The directive `Show`", "Use `@if` instead.", "appShow"]
		]);
	});

	it("gives a deprecated directive on an `<ng-template>`", () => {
		expect.assertions(1);

		expect(directives('<ng-template [appShow]="true"></ng-template>')).toStrictEqual([
			["The directive `Show`", "Use `@if` instead.", "appShow"]
		]);
	});

	it("gives each deprecated directive of an element", () => {
		expect.assertions(1);

		expect(directives('<app-old-card appOldTip="x" />')).toStrictEqual([
			["The directive `OldTip`", "Use `appTip` instead.", "appOldTip"],
			["The component `OldCard`", "Use `app-card` instead.", "app-old-card"]
		]);
	});

	it("gives a deprecated directive of a dependency", () => {
		expect.assertions(1);

		expect(directives('<p *ngIf="count"></p>')).toStrictEqual([
			[
				"The directive `NgIf`",
				"20.0 Use the `@if` block instead. Intent to remove in a future major release",
				"ngIf"
			]
		]);
	});

	it("gives nothing for a deprecated host directive", () => {
		expect.assertions(1);

		expect(directives("<app-hosting />")).toStrictEqual([]);
	});

	it("gives nothing for components and directives that are not deprecated", () => {
		expect.assertions(1);

		expect(directives('<app-card appTip="x" />')).toStrictEqual([]);
	});

	it("gives nothing for an element that no directive matches", () => {
		expect.assertions(1);

		expect(directives("<p></p>")).toStrictEqual([]);
	});
});
