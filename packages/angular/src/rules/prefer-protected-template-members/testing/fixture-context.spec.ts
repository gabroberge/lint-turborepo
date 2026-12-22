import { describe, expect, it } from "vitest";

import { componentSource } from "./component-source";
import { fixtureContext } from "./fixture-context";

describe(fixtureContext, { timeout: 60_000 }, () => {
	it("gives the context of a component of a file of the fixture project, as written on disk", () => {
		expect.assertions(1);

		expect(fixtureContext("shared.ts", "Second").component).toBe("Second");
	});

	it("gives the context of the component of the code it lints the file with", () => {
		expect.assertions(1);

		expect(fixtureContext("component.ts", "Orders", componentSource("template: ``")).component).toBe("Orders");
	});

	it("throws for a component the file does not declare", () => {
		expect.assertions(1);

		expect(() => fixtureContext("panel.ts", "Missing")).toThrow(
			"panel.ts of the fixture project declares no component Missing"
		);
	});
});
