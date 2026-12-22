import { describe, expect, it } from "vitest";

import { fixtureContexts } from "./fixture-contexts";
import { fixtureDir } from "./fixture-dir";

describe(fixtureContexts, { timeout: 60_000 }, () => {
	it("gives a context per component that uses a template file of the fixture project", () => {
		expect.assertions(1);

		const contexts = fixtureContexts(fixtureDir("workspace"), "app/shared.html", "{{ title() }}");

		expect(contexts.map((context) => context.component)).toStrictEqual(["First", "Second"]);
	});
});
