import { describe, expect, it } from "vitest";

import { templateSwitches } from "../template/template-switches";
import { inlineContext } from "../testing/inline-context";
import { missingMembers } from "./missing-members";

/** The values the first `@switch` of `template` misses, as TypeScript prints them. */
function missing(template: string): string[] {
	const { context } = inlineContext(template);
	const [block] = templateSwitches(context.nodes);

	if (block === undefined) {
		throw new Error("The template has no switch");
	}

	return missingMembers(context, block).map((member) => context.checker.typeToString(member));
}

describe(missingMembers, { timeout: 60_000 }, () => {
	it.each([
		["a literal", '@switch (status()) { @case ("idle") {} }', ['"loading"', '"done"']],
		["a member of an enum", "@switch (color) { @case (Color.Green) {} }", ["Color.Red", "Color.Blue"]],
		["a number that is a member of an enum", "@switch (level) { @case (0) {} }", ["undefined", "Level.High"]],
		["null", '@switch (maybeStatus()) { @case ("idle") {} @case (null) {} }', ['"loading"', '"done"']],
		["true", "@switch (open()) { @case (true) {} }", ["false"]],
		["cases that share a block", '@switch (status()) { @case ("idle") @case ("done") {} }', ['"loading"']],
		["no case", "@switch (mode) {}", ["Mode.On", "Mode.Off"]]
	])("gives what is left once %s is handled", (_name, template, expected) => {
		expect.assertions(1);

		expect(missing(template)).toStrictEqual(expected);
	});

	it.each([
		["each member is handled", '@switch (status()) { @case ("idle") {} @case ("loading") {} @case ("done") {} }'],
		["a default follows the cases", '@switch (status()) { @case ("idle") {} @default {} }'],
		["a default is written first", '@switch (status()) { @default {} @case ("idle") {} }'],
		["the default is never", '@switch (status()) { @case ("idle") {} @default never; }'],
		["the expression is a string", '@switch (title) { @case ("a") {} }'],
		["the expression is any", '@switch (anything) { @case ("a") {} }'],
		["a case is a string", "@switch (status()) { @case (title) {} }"],
		["a case is a union", "@switch (status()) { @case (fallback) {} }"],
		["a case is a boolean", "@switch (status()) { @case (open()) {} }"]
	])("gives none when %s", (_name, template) => {
		expect.assertions(1);

		expect(missing(template)).toStrictEqual([]);
	});
});
