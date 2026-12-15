import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { barrelPath } from "./barrel-path";

describe(barrelPath, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "customers/index.ts": "", "orders/Index.ts": "" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("returns the barrel file under the configured name", () => {
		expect.assertions(1);

		expect(barrelPath({ hasBarrel: true, path: tree.path("customers") }, "index.ts")).toBe(
			tree.path("customers/index.ts")
		);
	});

	it("rejects a barrel file written in another case", () => {
		expect.assertions(1);

		expect(() => barrelPath({ hasBarrel: true, path: tree.path("orders") }, "index.ts")).toThrow(
			`FsPath: ${tree.path("orders/index.ts")} does not exist`
		);
	});
});
