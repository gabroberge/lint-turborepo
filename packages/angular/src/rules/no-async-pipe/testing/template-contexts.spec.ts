import { describe, expect, it } from "vitest";

import { templateContexts } from "./template-contexts";

describe(templateContexts, { timeout: 60_000 }, () => {
	it("gives a context per component that uses the template file of the fixture project", () => {
		expect.assertions(1);

		const components = templateContexts("shared.html", "{{ total$ }}").map((context) => context.component);

		expect(components).toStrictEqual(["First", "Second", "Third"]);
	});
});
