import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, nextTurn } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { TypeScriptProject } from "./typescript-project";
import { typeScriptProjectFor } from "./typescript-project-for";

describe(typeScriptProjectFor, () => {
	let tree: FileTree;
	let first: TypeScriptProject;

	beforeEach(() => {
		tree = createFileTree({ "tsconfig.json": "{}" });
		first = typeScriptProjectFor(ts, tree.path("tsconfig.json"));
	});

	afterEach(() => {
		tree.remove();
	});

	it("builds the project once per config file and turn", () => {
		expect.assertions(1);

		expect(typeScriptProjectFor(ts, tree.path("tsconfig.json"))).toBe(first);
	});

	it("builds the project again in the next turn", async () => {
		expect.assertions(1);

		await nextTurn();

		expect(typeScriptProjectFor(ts, tree.path("tsconfig.json"))).not.toBe(first);
	});
});
