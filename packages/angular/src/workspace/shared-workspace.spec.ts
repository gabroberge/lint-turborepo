import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { sharedWorkspace } from "./shared-workspace";
import { workspaceFixture } from "./testing/workspace-fixture";

describe(sharedWorkspace, { timeout: 60_000 }, () => {
	it("gives the same workspace to every caller", () => {
		expect.assertions(1);

		expect(sharedWorkspace()).toBe(sharedWorkspace());
	});

	it("gives a workspace that answers for a file", () => {
		expect.assertions(1);

		const card = `${workspaceFixture}/app/card.html`;
		const contexts = sharedWorkspace().templateContexts(card, readFileSync(card, "utf8"));

		expect(contexts.map((context) => context.component)).toStrictEqual(["Card"]);
	});
});
