import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { writeFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { barrelModulesFor } from "./barrel-modules-for";

describe(barrelModulesFor, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "src/customers/index.ts": "", "src/orders/order.ts": "" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("searches once per directory and barrel name", () => {
		expect.assertions(1);

		const first = barrelModulesFor(tree.path("src"), "index.ts");

		writeFileSync(tree.path("src/orders/index.ts"), "");

		expect(barrelModulesFor(tree.path("src"), "index.ts")).toBe(first);
	});

	it("searches again for another barrel name", () => {
		expect.assertions(1);

		barrelModulesFor(tree.path("src"), "index.ts");

		expect(barrelModulesFor(tree.path("src"), "order.ts")).toStrictEqual([tree.path("src/orders")]);
	});
});
