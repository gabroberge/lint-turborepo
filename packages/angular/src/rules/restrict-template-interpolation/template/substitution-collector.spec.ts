import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { SubstitutionCollector } from "./substitution-collector";

/** The place and the text that `template` writes for each substitution it collects. */
function substitutions(template: string): [string, string][] {
	const collector = new SubstitutionCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector.substitutions.map(({ expression, place }) => [
		place,
		template.slice(expression.sourceSpan.start, expression.sourceSpan.end)
	]);
}

describe(SubstitutionCollector, () => {
	it.each([
		["a text interpolation", "<p>{{ a }}</p>", [["interpolation", "a"]]],
		["an attribute interpolation", '<p title="{{ a }}"></p>', [["interpolation", "a"]]],
		[
			"each expression of an interpolation",
			"{{ a }} and {{ b | json }}",
			[
				["interpolation", "a"],
				["interpolation", "b | json"]
			]
		],
		[
			"each substitution of a template literal",
			"{{ `x ${a} ${b}` }}",
			[
				["interpolation", "`x ${a} ${b}`"],
				["template literal", "a"],
				["template literal", "b"]
			]
		],
		["a template literal of a property binding", '<p [title]="`x ${a}`"></p>', [["template literal", "a"]]],
		["a template literal of a handler", '<p (click)="go(`x ${a}`)"></p>', [["template literal", "a"]]]
	])("collects %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(substitutions(template)).toStrictEqual(expected);
	});

	it.each([
		["a property binding", '<p [title]="a"></p>'],
		["an attribute binding", '<p [attr.title]="a"></p>']
	])("collects nothing from %s", (_name, template) => {
		expect.assertions(1);

		expect(substitutions(template)).toStrictEqual([]);
	});
});
