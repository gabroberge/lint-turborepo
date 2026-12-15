import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, nextTurn } from "@gabroberge/oxlint-testing";
import { mkdirSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { Configuration } from "../../config";
import { defaultConfiguration } from "../../config";
import { barrelLessModulesFor } from "./barrel-less-modules-for";

describe(barrelLessModulesFor, () => {
	let tree: FileTree;
	let configuration: Configuration;

	beforeEach(() => {
		tree = createFileTree({ "src/orders/order.ts": "" });
		configuration = { ...defaultConfiguration, modules: { "src/<domain>": "domain" } };
	});

	afterEach(() => {
		tree.remove();
	});

	describe("directory created during the turn", () => {
		let first: readonly string[];

		beforeEach(() => {
			first = barrelLessModulesFor(tree.root, configuration);
			mkdirSync(tree.path("src/customers"));
		});

		it("keeps the modules found first", () => {
			expect.assertions(2);

			expect(first).toStrictEqual([tree.path("src/orders")]);
			expect(barrelLessModulesFor(tree.root, configuration)).toBe(first);
		});

		it("finds the new module in the next turn", async () => {
			expect.assertions(1);

			await nextTurn();

			expect(barrelLessModulesFor(tree.root, configuration)).toStrictEqual([
				tree.path("src/customers"),
				tree.path("src/orders")
			]);
		});
	});
});
