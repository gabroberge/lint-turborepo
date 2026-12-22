import { describe, expect, it } from "vitest";

import { templateApiUses } from "../template/template-api-uses";
import { inlineUses } from "../testing/inline-uses";
import { deprecatedBindings } from "./deprecated-bindings";

function bindings(template: string): ReturnType<typeof inlineUses> {
	return inlineUses(template, (context) =>
		templateApiUses(context.nodes).bindings.flatMap((binding) => deprecatedBindings(context, binding))
	);
}

describe(deprecatedBindings, { timeout: 60_000 }, () => {
	it("gives a deprecated signal input bound by a property binding", () => {
		expect.assertions(1);

		expect(bindings('<app-card [width]="count" />')).toStrictEqual([
			["The input `width` of `Card`", "Use `size` instead.", "width"]
		]);
	});

	it("gives a deprecated decorated input", () => {
		expect.assertions(1);

		expect(bindings('<app-card [legacyWidth]="count" />')).toStrictEqual([
			["The input `legacyWidth` of `Card`", "Use `width` instead.", "legacyWidth"]
		]);
	});

	it("gives a deprecated input set by an attribute", () => {
		expect.assertions(1);

		expect(bindings('<p appTip="a" tipText="b"></p>')).toStrictEqual([
			["The input `tipText` of `Tip`", "Use `appTip` instead.", "tipText"]
		]);
	});

	it("gives a deprecated output", () => {
		expect.assertions(1);

		expect(bindings('<app-card (dismissed)="save()" (legacyClosed)="save()" />')).toStrictEqual([
			["The output `dismissed` of `Card`", "Use `closed` instead.", "dismissed"],
			["The output `legacyClosed` of `Card`", null, "legacyClosed"]
		]);
	});

	it("gives nothing for inputs and outputs that are not deprecated", () => {
		expect.assertions(1);

		expect(bindings('<app-card [size]="count" (closed)="save()" appTip="x" />')).toStrictEqual([]);
	});

	it("gives nothing for the deprecated inputs of a deprecated directive", () => {
		expect.assertions(1);

		expect(bindings('<p *ngIf="count; else other"></p><ng-template #other />')).toStrictEqual([]);
	});

	it("gives nothing for the properties and events of the element", () => {
		expect.assertions(1);

		expect(bindings('<button [disabled]="true" (click)="save()" class="a"></button>')).toStrictEqual([]);
	});
});
