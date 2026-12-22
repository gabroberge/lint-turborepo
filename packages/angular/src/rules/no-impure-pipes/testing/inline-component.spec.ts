import { describe, expect, it } from "vitest";

import { inlineComponent } from "./inline-component";

describe(inlineComponent, () => {
	it("writes the template inline, in backticks", () => {
		expect.assertions(1);

		expect(inlineComponent("{{ title() }}")).toContain(
			"	template: `{{ title() }}`\n})\nexport class AppComponent {"
		);
	});
});
