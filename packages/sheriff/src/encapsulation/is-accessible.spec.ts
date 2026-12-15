import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultConfiguration } from "../config";
import type { ModuleInfo } from "../module";
import { isAccessible } from "./is-accessible";

describe(isAccessible, () => {
	let tree: FileTree;
	let barrelModule: ModuleInfo;
	let barrelLessModule: ModuleInfo;
	let rootModule: ModuleInfo;

	beforeEach(() => {
		tree = createFileTree({
			"src/customers/index.ts": "",
			"src/customers/internal/repository.ts": "",
			"src/orders/api.ts": "",
			"src/orders/internal/order.ts": "",
			"src/shared.ts": ""
		});
		barrelModule = { hasBarrel: true, path: tree.path("src/customers") };
		barrelLessModule = { hasBarrel: false, path: tree.path("src/orders") };
		rootModule = { hasBarrel: false, path: tree.root };
	});

	afterEach(() => {
		tree.remove();
	});

	it("allows any file of the same module", () => {
		expect.assertions(1);

		expect(
			isAccessible(
				barrelModule,
				tree.path("src/customers/internal/repository.ts"),
				barrelModule.path,
				tree.root,
				defaultConfiguration
			)
		).toBe(true);
	});

	it("allows only the barrel file of a barrel module", () => {
		expect.assertions(2);

		const accessible = (path: string): boolean =>
			isAccessible(barrelModule, tree.path(path), tree.root, tree.root, defaultConfiguration);

		expect(accessible("src/customers/index.ts")).toBe(true);
		expect(accessible("src/customers/internal/repository.ts")).toBe(false);
	});

	it("allows the exposed files of a barrel-less module when they are enabled", () => {
		expect.assertions(3);

		const accessible = (path: string, enableBarrelLess: boolean): boolean =>
			isAccessible(barrelLessModule, tree.path(path), tree.root, tree.root, {
				...defaultConfiguration,
				enableBarrelLess
			});

		expect(accessible("src/orders/api.ts", true)).toBe(true);
		expect(accessible("src/orders/internal/order.ts", true)).toBe(false);
		expect(accessible("src/orders/api.ts", false)).toBe(false);
	});

	it("allows the root module with excludeRoot", () => {
		expect.assertions(1);

		expect(
			isAccessible(rootModule, tree.path("src/shared.ts"), barrelModule.path, tree.root, {
				...defaultConfiguration,
				excludeRoot: true
			})
		).toBe(true);
	});
});
