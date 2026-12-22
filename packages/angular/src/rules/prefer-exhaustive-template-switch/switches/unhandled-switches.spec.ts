import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { unhandledSwitches } from "./unhandled-switches";

describe(unhandledSwitches, { timeout: 60_000 }, () => {
	it("describes a switch that misses values, by the span of its expression", () => {
		expect.assertions(1);

		const { code, context } = inlineContext("@switch (color) { @case (Color.Red) {} }");
		const start = code.indexOf("color) {");

		expect(unhandledSwitches(context)).toStrictEqual([
			{
				members: "`Color.Green`, `Color.Blue`",
				span: { end: start + "color".length, start },
				type: "Color"
			}
		]);
	});

	it("gives the switches in the order of the template, the nested ones too", () => {
		expect.assertions(1);

		const { context } = inlineContext(
			"@switch (color) { @case (Color.Red) { @switch (mode) { @case (Mode.On) {} } } } @switch (open()) { @case (true) {} }"
		);

		expect(unhandledSwitches(context).map((found) => found.type)).toStrictEqual(["Color", "Mode", "boolean"]);
	});

	it("gives none for a switch that handles each value", () => {
		expect.assertions(1);

		const { context } = inlineContext("@switch (mode) { @case (Mode.On) {} @case (Mode.Off) {} }");

		expect(unhandledSwitches(context)).toStrictEqual([]);
	});
});
