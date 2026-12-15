import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { symlinkSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { subdirectories } from "./subdirectories";

describe(subdirectories, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "src/a/file.ts": "", "src/main.ts": "", "vendor/file.ts": "" });
		symlinkSync(tree.path("vendor"), tree.path("src/linked"));
	});

	afterEach(() => {
		tree.remove();
	});

	it("lists the directories directly inside, without files or symlinks", () => {
		expect.assertions(1);

		expect(subdirectories(tree.path("src"))).toStrictEqual([tree.path("src/a")]);
	});
});
