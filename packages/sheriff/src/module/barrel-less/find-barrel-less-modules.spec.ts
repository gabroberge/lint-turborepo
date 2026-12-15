import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { findBarrelLessModules } from "./find-barrel-less-modules";

describe(findBarrelLessModules, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "src/customers/index.ts": "", "src/orders/order.ts": "", "src/shared.ts": "" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("returns the declared directories that have no barrel file", () => {
		expect.assertions(1);

		expect(findBarrelLessModules({ "src/<domain>": "domain" }, tree.root, "index.ts")).toStrictEqual([
			tree.path("src/orders")
		]);
	});
});
