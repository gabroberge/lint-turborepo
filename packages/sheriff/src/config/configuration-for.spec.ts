import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { writeFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { configurationFor } from "./configuration-for";

describe(configurationFor, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "sheriff.config.ts": "export const config = { excludeRoot: true };" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("reads the config once per root, ignoring later changes", () => {
		expect.assertions(2);

		const first = configurationFor(tree.root);

		writeFileSync(tree.path("sheriff.config.ts"), "export const config = { excludeRoot: false };");

		expect(first.excludeRoot).toBe(true);
		expect(configurationFor(tree.root)).toBe(first);
	});
});
