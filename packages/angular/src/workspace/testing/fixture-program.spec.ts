import { describe, expect, it } from "vitest";

import { fixtureProgram } from "./fixture-program";
import { workspaceFixture } from "./workspace-fixture";

describe(fixtureProgram, { timeout: 60_000 }, () => {
	it("holds the files of the fixture's app project", () => {
		expect.assertions(1);

		expect(fixtureProgram().getTsProgram().getSourceFile(`${workspaceFixture}/app/card.ts`)).toBeDefined();
	});

	it("leaves the files of the fixture's spec project", () => {
		expect.assertions(1);

		expect(fixtureProgram().getTsProgram().getSourceFile(`${workspaceFixture}/spec/harness.ts`)).toBeUndefined();
	});

	it("compiles the program once", () => {
		expect.assertions(1);

		expect(fixtureProgram()).toBe(fixtureProgram());
	});
});
