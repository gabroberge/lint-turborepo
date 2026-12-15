import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { symlinkSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { isExistingFile } from "./is-existing-file";

describe(isExistingFile, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "src/file.ts": "" });
		symlinkSync(tree.path("src/file.ts"), tree.path("link.ts"));
	});

	afterEach(() => {
		tree.remove();
	});

	it("accepts an absolute path to a file", () => {
		expect.assertions(1);

		expect(isExistingFile(tree.path("src/file.ts"))).toBe(true);
	});

	it.each([
		["a directory", "src"],
		["a missing file", "src/missing.ts"],
		["a symlink", "link.ts"]
	])("rejects %s", (_, path) => {
		expect.assertions(1);

		expect(isExistingFile(tree.path(path))).toBe(false);
	});

	it("rejects a relative path", () => {
		expect.assertions(1);

		expect(isExistingFile("src/file.ts")).toBe(false);
	});
});
