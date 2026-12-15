import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { symlinkSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { findBarrelModules } from "./find-barrel-modules";

describe(findBarrelModules, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"src/customers/Index.ts": "",
			"src/customers/internal/index.ts": "",
			"src/orders/order.ts": "",
			"vendor/lib/index.ts": ""
		});
		symlinkSync(tree.path("vendor"), tree.path("src/linked"));
	});

	afterEach(() => {
		tree.remove();
	});

	it("finds every directory with the barrel file, in any case, without following symlinks", () => {
		expect.assertions(1);

		expect(findBarrelModules(tree.path("src"), "index.ts").sort()).toStrictEqual([
			tree.path("src/customers"),
			tree.path("src/customers/internal")
		]);
	});
});
