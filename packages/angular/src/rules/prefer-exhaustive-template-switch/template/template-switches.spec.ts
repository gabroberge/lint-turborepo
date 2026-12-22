import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { templateSwitches } from "./template-switches";

/** The source of the expressions of the `@switch` blocks of `template`, in visiting order. */
function switchExpressions(template: string): string[] {
	const { code, context } = inlineContext(template);

	return templateSwitches(context.nodes).map((block) =>
		code.slice(block.expression.sourceSpan.start, block.expression.sourceSpan.end)
	);
}

describe(templateSwitches, { timeout: 60_000 }, () => {
	it("gives the switches of the template, nested ones and those of an element included", () => {
		expect.assertions(1);

		const template =
			"@switch (color) { @case (Color.Red) { @switch (mode) { @default {} } } } <p>@switch (level) { @default {} }</p>";

		expect(switchExpressions(template)).toStrictEqual(["color", "mode", "level"]);
	});

	it("gives a switch in a loop", () => {
		expect.assertions(1);

		expect(switchExpressions("@for (word of words; track word) { @switch (mode) { @default {} } }")).toStrictEqual([
			"mode"
		]);
	});

	it("gives none for a template without a switch", () => {
		expect.assertions(1);

		expect(switchExpressions("@if (open()) { <p></p> }")).toStrictEqual([]);
	});
});
