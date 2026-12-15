import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { matchingDirectories } from "./matching-directories";

describe(matchingDirectories, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"src/billing/data/a.ts": "",
			"src/billing/misc/a.ts": "",
			"src/shop/data/a.ts": "",
			"test/a.ts": ""
		});
	});

	afterEach(() => {
		tree.remove();
	});

	it("returns the directories matching a whole pattern", () => {
		expect.assertions(1);

		expect(matchingDirectories({ src: { "*": { data: {} } } }, tree.root).sort()).toStrictEqual([
			tree.path("src/billing/data"),
			tree.path("src/shop/data")
		]);
	});

	it("includes a directory that ends one pattern and continues another", () => {
		expect.assertions(1);

		expect(matchingDirectories({ src: { "": {}, billing: {} } }, tree.root).sort()).toStrictEqual([
			tree.path("src"),
			tree.path("src/billing")
		]);
	});
});
