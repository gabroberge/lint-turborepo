import { describe, expect, it } from "vitest";

import { componentSource } from "./component-source";
import { inlineComponent } from "./inline-component";

describe(inlineComponent, () => {
	it("writes the template inline, in backticks", () => {
		expect.assertions(1);

		expect(inlineComponent("{{ title() }}")).toBe(componentSource("template: `{{ title() }}`"));
	});
});
