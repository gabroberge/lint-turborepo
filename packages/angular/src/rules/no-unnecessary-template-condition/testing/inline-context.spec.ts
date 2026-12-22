import { describe, expect, it } from "vitest";

import { looseFixtureDir } from "./fixture-dir";
import { inlineContext } from "./inline-context";

describe(inlineContext, { timeout: 60_000 }, () => {
	it("gives the context of the component of the fixture project, with its code", () => {
		expect.assertions(2);

		const { code, context } = inlineContext("<p>{{ label }}</p>");

		expect(context.component).toBe("AppComponent");
		expect(code).toContain("template: `<p>{{ label }}</p>`");
	});

	it("gives the context of the component of another fixture project", () => {
		expect.assertions(1);

		const { compilerOptions } = inlineContext("<p>{{ label }}</p>", looseFixtureDir).context;

		expect(compilerOptions.strict).toBe(false);
	});
});
