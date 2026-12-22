import { describe, expect, it } from "vitest";

import { inlineContext } from "./inline-context";

describe(inlineContext, { timeout: 60_000 }, () => {
	it("gives the context of the component of the fixture project, with its code", () => {
		expect.assertions(2);

		const { code, context } = inlineContext("<p>{{ title() }}</p>");

		expect(context.component).toBe("AppComponent");
		expect(code).toContain("template: `<p>{{ title() }}</p>`");
	});
});
