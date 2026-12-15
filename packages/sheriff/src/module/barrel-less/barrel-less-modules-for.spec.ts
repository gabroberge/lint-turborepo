import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { mkdirSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultConfiguration } from "../../config";
import { barrelLessModulesFor } from "./barrel-less-modules-for";

describe(barrelLessModulesFor, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "src/orders/order.ts": "" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("searches once per root", () => {
		expect.assertions(2);

		const configuration = { ...defaultConfiguration, modules: { "src/<domain>": "domain" } };
		const first = barrelLessModulesFor(tree.root, configuration);

		mkdirSync(tree.path("src/customers"));

		expect(first).toStrictEqual([tree.path("src/orders")]);
		expect(barrelLessModulesFor(tree.root, configuration)).toBe(first);
	});
});
