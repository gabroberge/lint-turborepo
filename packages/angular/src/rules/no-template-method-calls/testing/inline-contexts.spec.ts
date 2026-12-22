import { describe, expect, it } from "vitest";

import { inlineComponent } from "./inline-component";
import { inlineContexts } from "./inline-contexts";

describe(inlineContexts, { timeout: 60_000 }, () => {
	it("gives the component file it types", () => {
		expect.assertions(1);

		expect(inlineContexts("{{ title() }}").code).toBe(inlineComponent("{{ title() }}"));
	});

	it("gives the context of the component", () => {
		expect.assertions(1);

		expect(inlineContexts("{{ title() }}").contexts.map((context) => context.component)).toStrictEqual([
			"AppComponent"
		]);
	});
});
