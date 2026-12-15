import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultConfiguration } from "../config";
import { projectModules } from "./project-modules";

describe(projectModules, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"lib/other/index.ts": "",
			"src/customers/index.ts": "",
			"src/main.ts": "",
			"src/orders/order.ts": ""
		});
	});

	afterEach(() => {
		tree.remove();
	});

	describe("barrel modules only", () => {
		it("returns the root and the barrel modules of the files' top-level directories", () => {
			expect.assertions(1);

			expect(projectModules(tree.root, defaultConfiguration, [tree.path("src/main.ts")])).toStrictEqual([
				{ hasBarrel: true, path: tree.path("src/customers") },
				{ hasBarrel: false, path: tree.root }
			]);
		});
	});

	describe("barrel-less modules enabled", () => {
		it("adds the declared modules, a barrel winning at the same path", () => {
			expect.assertions(1);

			const configuration = {
				...defaultConfiguration,
				enableBarrelLess: true,
				modules: { "src/<domain>": "domain" }
			};

			expect(projectModules(tree.root, configuration, [tree.path("src/main.ts")])).toStrictEqual([
				{ hasBarrel: false, path: tree.path("src/orders") },
				{ hasBarrel: true, path: tree.path("src/customers") },
				{ hasBarrel: false, path: tree.root }
			]);
		});
	});
});
