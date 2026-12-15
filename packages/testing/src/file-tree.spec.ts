import { existsSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { FileTree } from "./file-tree";
import { createFileTree } from "./file-tree";

describe(createFileTree, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "nested/deep/file.ts": "export const value = 1;\n", "top.ts": "" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("writes each file with its content, creating parent directories", () => {
		expect.assertions(1);

		expect(readFileSync(join(tree.root, "nested/deep/file.ts"), "utf8")).toBe("export const value = 1;\n");
	});

	it("writes empty files", () => {
		expect.assertions(1);

		expect(readFileSync(join(tree.root, "top.ts"), "utf8")).toBe("");
	});

	it("resolves the root through symlinks", () => {
		expect.assertions(1);

		expect(realpathSync(tree.root)).toBe(tree.root);
	});

	it("resolves a relative path inside the root", () => {
		expect.assertions(1);

		expect(tree.path("nested/deep/file.ts")).toBe(join(tree.root, "nested/deep/file.ts"));
	});

	it("deletes the whole tree on remove", () => {
		expect.assertions(1);

		tree.remove();

		expect(existsSync(tree.root)).toBe(false);
	});
});
