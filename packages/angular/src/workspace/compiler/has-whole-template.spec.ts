import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { withTemplateContext } from "../testing/with-template-context";
import { hasWholeTemplate } from "./has-whole-template";

/** Whether the template of the `Panel` component of `panel.ts`, whose decorator has `metadata`, is whole. */
function isWhole(metadata: string, files: Readonly<Record<string, string>> = {}): boolean {
	const panel = [
		'import { Component } from "@angular/core";',
		`@Component({ selector: "app-panel", ${metadata} })`,
		"export class Panel {",
		"	open = false;",
		"}"
	].join("\n");

	return withTemplateContext({ ...files, "panel.ts": panel }, "Panel", (context) => context.hasWholeTemplate());
}

describe(hasWholeTemplate, { timeout: 60_000 }, () => {
	it.each([
		["an inline template", "template: `@if (open) { <p></p> }`", {}],
		["an empty inline template", "template: ``", {}],
		["a template file", 'templateUrl: "./panel.html"', { "panel.html": "<p>{{ open }}</p>" }]
	])("tells %s", (_name, metadata, files) => {
		expect.assertions(1);

		expect(isWhole(metadata, files)).toBe(true);
	});

	it.each([
		["a template with an unclosed block", "template: `@if (open) { <p></p>`"],
		["a template with an expression that does not parse", "template: `{{ open( }}`"],
		["a template file that does not exist", 'templateUrl: "./missing.html"']
	])("does not tell %s", (_name, metadata) => {
		expect.assertions(1);

		expect(isWhole(metadata)).toBe(false);
	});

	it("does not tell a class that is no component", () => {
		expect.assertions(1);

		expect(hasWholeTemplate(fixtureProgram(), fixtureClass("inline.ts", "Plain"))).toBe(false);
	});
});
