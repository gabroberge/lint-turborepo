import { describe, expect, it } from "vitest";

import { fixtureProgram } from "../testing/fixture-program";
import { workspaceFixture } from "../testing/workspace-fixture";
import { templateContexts } from "./template-contexts";

/** The node counts of the contexts of a file of the fixture, by component; `null` when the program gives none. */
function nodeCounts(file: string): [string, number][] | null {
	const contexts = templateContexts(fixtureProgram(), `${workspaceFixture}/${file}`);
	if (contexts === null) {
		return null;
	}

	return contexts.map((context) => [context.component, context.nodes.length]);
}

describe(templateContexts, { timeout: 60_000 }, () => {
	it("gives a template file the contexts of the components that use it, over its nodes", () => {
		expect.assertions(1);

		expect(nodeCounts("app/shared.html")).toStrictEqual([
			["First", 2],
			["Second", 2]
		]);
	});

	it("gives a TypeScript file the contexts of the components it declares, over what it writes for them", () => {
		expect.assertions(1);

		expect(nodeCounts("app/shared.ts")).toStrictEqual([
			["First", 0],
			["Second", 0]
		]);
	});

	it("gives nothing for a template file no component uses", () => {
		expect.assertions(1);

		expect(nodeCounts("app/orphan.html")).toBeNull();
	});

	it("gives nothing for a TypeScript file the program does not hold", () => {
		expect.assertions(1);

		expect(nodeCounts("spec/harness.ts")).toBeNull();
	});
});
