import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { missingImports } from "./missing-imports";

/** Each attribute of the inline template that directives are missing for, with their names. */
function missingOf(imports: string, template: string): [string, string[]][] {
	return missingImports(inlineContext(imports, template)).map(({ attribute, directives }) => [
		attribute.name,
		directives.map((directive) => directive.name)
	]);
}

describe(missingImports, { timeout: 60_000 }, () => {
	it("gives each attribute that directives the component does not import match", () => {
		expect.assertions(1);

		expect(missingOf("", '<a routerLink="/orders" appTip>Orders</a>')).toStrictEqual([
			["routerLink", ["RouterLink"]],
			["appTip", ["Tip"]]
		]);
	});

	it("gives the directives that match the same attribute together", () => {
		expect.assertions(1);

		expect(missingOf("", "<p appTooltip></p>")).toStrictEqual([["appTooltip", ["Tooltip", "TooltipAnchor"]]]);
	});

	it.each([
		["a directive the component applies", "Tip", "<p appTip></p>"],
		["a directive applied as a host directive", "Host", "<p appHost appTip></p>"],
		["an attribute that an applied directive requires", "Tooltip", "<p appTooltip></p>"],
		["an attribute that an applied component reads as an input", "Card", '<app-card appTip="a" />']
	])("gives nothing for %s", (_name, imports, template) => {
		expect.assertions(1);

		expect(missingOf(imports, template)).toStrictEqual([]);
	});
});
