import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { typeScriptProjectFor } from "./typescript-project-for";

describe(typeScriptProjectFor, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "tsconfig.json": "{}" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("builds the project once per config file", () => {
		expect.assertions(1);

		expect(typeScriptProjectFor(tree.path("tsconfig.json"))).toBe(typeScriptProjectFor(tree.path("tsconfig.json")));
	});
});
