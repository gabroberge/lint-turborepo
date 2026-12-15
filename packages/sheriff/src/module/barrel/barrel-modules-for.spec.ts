import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, nextTurn } from "@gabroberge/oxlint-testing";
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

	describe("barrel added during the turn", () => {
		let first: readonly string[];

		beforeEach(() => {
			first = barrelModulesFor(tree.path("src"), "index.ts");
			writeFileSync(tree.path("src/orders/index.ts"), "");
		});

		it("keeps the modules found first", () => {
			expect.assertions(1);

			expect(barrelModulesFor(tree.path("src"), "index.ts")).toBe(first);
		});

		it("finds the new barrel module in the next turn", async () => {
			expect.assertions(1);

			await nextTurn();

			expect(barrelModulesFor(tree.path("src"), "index.ts")).toStrictEqual([
				tree.path("src/customers"),
				tree.path("src/orders")
			]);
		});
	});

	it("searches again for another barrel name", () => {
		expect.assertions(1);

		barrelModulesFor(tree.path("src"), "index.ts");

		expect(barrelModulesFor(tree.path("src"), "order.ts")).toStrictEqual([tree.path("src/orders")]);
	});
});
