import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, nextTurn } from "@gabroberge/oxlint-testing";
import { writeFileSync } from "node:fs";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { Configuration } from "./configuration";
import { configurationFor } from "./configuration-for";

describe(configurationFor, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "sheriff.config.ts": "export const config = { excludeRoot: true };" });
	});

	afterEach(() => {
		tree.remove();
	});

	describe("config changed during the turn", () => {
		let first: Configuration;

		beforeEach(() => {
			first = configurationFor(ts, tree.root);
			writeFileSync(tree.path("sheriff.config.ts"), "export const config = { excludeRoot: false };");
		});

		it("keeps the config read first", () => {
			expect.assertions(2);

			expect(first.excludeRoot).toBe(true);
			expect(configurationFor(ts, tree.root)).toBe(first);
		});

		it("reads the changed config in the next turn", async () => {
			expect.assertions(1);

			await nextTurn();

			expect(configurationFor(ts, tree.root).excludeRoot).toBe(false);
		});
	});
});
