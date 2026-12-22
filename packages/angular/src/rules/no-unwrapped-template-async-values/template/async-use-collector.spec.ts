import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { AsyncUseCollector } from "./async-use-collector";
import { templateUses } from "./template-uses";

describe(AsyncUseCollector, { timeout: 60_000 }, () => {
	it("collects each substitution of a template literal as an interpolation", () => {
		expect.assertions(1);

		const { context } = inlineContext("{{ title$ }}");
		const collector = templateUses(context.nodes);

		expect(collector.uses.map((use) => use.position)).toStrictEqual(["interpolation"]);
	});

	it("collects nothing for what a template only passes on", () => {
		expect.assertions(1);

		const { context } = inlineContext('<button (click)="track(title$)"></button> {{ title$ | async }}');

		expect(templateUses(context.nodes).uses.map((use) => use.position)).toStrictEqual(["interpolation"]);
	});
});
