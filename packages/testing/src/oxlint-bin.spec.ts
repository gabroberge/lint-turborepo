import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { FileTree } from "./file-tree";
import { createFileTree } from "./file-tree";
import { oxlintBin } from "./oxlint-bin";

describe(oxlintBin, () => {
	let tree: FileTree;

	afterEach(() => {
		tree.remove();
	});

	describe("installed in the package", () => {
		beforeEach(() => {
			tree = createFileTree({
				"node_modules/.bin/oxlint": "",
				"packages/plugin/node_modules/.bin/oxlint": ""
			});
		});

		it("prefers the package's own executable", () => {
			expect.assertions(1);

			expect(oxlintBin(tree.path("packages/plugin"))).toBe(tree.path("packages/plugin/node_modules/.bin/oxlint"));
		});
	});

	describe("installed at the workspace root", () => {
		beforeEach(() => {
			tree = createFileTree({ "node_modules/.bin/oxlint": "", "packages/plugin/package.json": "{}" });
		});

		it("falls back to the workspace's executable", () => {
			expect.assertions(1);

			expect(oxlintBin(tree.path("packages/plugin"))).toBe(tree.path("node_modules/.bin/oxlint"));
		});
	});

	describe("not installed", () => {
		beforeEach(() => {
			tree = createFileTree({ "packages/plugin/package.json": "{}" });
		});

		it("reports that oxlint is not installed", () => {
			expect.assertions(1);

			expect(() => oxlintBin(tree.path("packages/plugin"))).toThrow("oxlint is not installed");
		});
	});
});
