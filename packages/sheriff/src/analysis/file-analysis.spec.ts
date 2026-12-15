import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createFileAnalysis } from "./file-analysis";

describe(createFileAnalysis, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"src/app/main.ts": "",
			"src/customers/index.ts": "export const customer = 1;",
			"tsconfig.json": "{}"
		});
	});

	afterEach(() => {
		tree.remove();
	});

	it("resolves the imports of the given content, not of the file on disk", () => {
		expect.assertions(1);

		const analysis = createFileAnalysis(tree.path("src/app/main.ts"), 'import "../customers";');

		expect(analysis.imports().importedPaths).toStrictEqual([tree.path("src/customers/index.ts")]);
	});

	it("lists the modules of the file and its imports", () => {
		expect.assertions(1);

		const analysis = createFileAnalysis(tree.path("src/app/main.ts"), 'import "../customers";');

		expect(analysis.modules()).toStrictEqual([
			{ hasBarrel: true, path: tree.path("src/customers") },
			{ hasBarrel: false, path: tree.root }
		]);
	});

	it("computes each step once", () => {
		expect.assertions(1);

		const analysis = createFileAnalysis(tree.path("src/app/main.ts"), "");

		expect(analysis.imports()).toBe(analysis.imports());
	});
});
