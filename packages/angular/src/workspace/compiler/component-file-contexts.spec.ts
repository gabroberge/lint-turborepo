import { describe, expect, it } from "vitest";

import { fixtureProgram } from "../testing/fixture-program";
import { typeOfName } from "../testing/type-of-name";
import { workspaceFixture } from "../testing/workspace-fixture";
import { componentFileContexts } from "./component-file-contexts";

/** The names of the components the contexts of a file of the fixture are for; `null` when the program lacks it. */
function componentsOf(file: string): string[] | null {
	const contexts = componentFileContexts(fixtureProgram(), `${workspaceFixture}/${file}`);
	if (contexts === null) {
		return null;
	}

	return contexts.map((context) => context.component);
}

describe(componentFileContexts, { timeout: 60_000 }, () => {
	it("gives a context per component, and none for another class", () => {
		expect.assertions(1);

		expect(componentsOf("app/inline.ts")).toStrictEqual(["Inline"]);
	});

	it("gives a context for each component of the file", () => {
		expect.assertions(1);

		expect(componentsOf("app/shared.ts")).toStrictEqual(["First", "Second"]);
	});

	it("gives each context the nodes its component file writes", () => {
		expect.assertions(1);

		const contexts = componentFileContexts(fixtureProgram(), `${workspaceFixture}/app/inline.ts`) ?? [];

		expect(contexts.map((context) => typeOfName(context, "active"))).toStrictEqual(["WritableSignal<boolean>"]);
	});

	it("gives no context for a file without a component", () => {
		expect.assertions(1);

		expect(componentsOf("app/model.ts")).toStrictEqual([]);
	});

	it("gives nothing for a file the program does not hold", () => {
		expect.assertions(1);

		expect(componentsOf("spec/harness.ts")).toBeNull();
	});
});
