import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { templateUses } from "./template-uses";

/** The positions in which the template of the fixture component uses a value, in collecting order. */
function positions(template: string): string[] {
	return templateUses(inlineContext(template).context.nodes).uses.map((use) => use.position);
}

describe(templateUses, { timeout: 60_000 }, () => {
	it.each([
		["an interpolation", "{{ title$ }}", ["interpolation"]],
		["an @if", "@if (busy$) {}", ["condition"]],
		["a ternary", "{{ busy$ ? 1 : 2 }}", ["interpolation", "condition"]],
		["a negation", "{{ !busy$ }}", ["interpolation", "condition"]],
		["an &&", "@if (busy$ && count) {}", ["condition", "condition"]],
		["a when trigger", "@defer (when busy$) {}", ["condition"]],
		["an arithmetic operator", "{{ count + 1 }}", ["interpolation", "operand", "operand"]],
		["an equality", "@if (count === 1) {}", ["condition"]]
	])("collects %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(positions(template)).toStrictEqual(expected);
	});

	it("collects the bindings of elements, those of a host included", () => {
		expect.assertions(1);

		const { context } = inlineContext('<p [title]="title" [class.a]="busy$"></p>');

		expect(templateUses(context.nodes).bindings.map((binding) => binding.name)).toStrictEqual(["title", "a"]);
	});
});
