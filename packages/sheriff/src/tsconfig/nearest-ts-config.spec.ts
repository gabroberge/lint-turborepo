import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, nextTurn } from "@gabroberge/oxlint-testing";
import { symlinkSync, writeFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { nearestTsConfig } from "./nearest-ts-config";

describe(nearestTsConfig, () => {
	let tree: FileTree | undefined = undefined;

	afterEach(() => {
		tree?.remove();
	});

	describe("config in a parent directory", () => {
		it("returns the closest one", () => {
			expect.assertions(1);

			tree = createFileTree({
				"packages/app/src/main.ts": "",
				"packages/app/tsconfig.json": "{}",
				"tsconfig.json": "{}"
			});

			expect(nearestTsConfig(tree.path("packages/app/src/main.ts"))).toBe(
				tree.path("packages/app/tsconfig.json")
			);
		});
	});

	describe("symlink named tsconfig.json", () => {
		it("skips it", () => {
			expect.assertions(1);

			tree = createFileTree({ "app/main.ts": "", "base.json": "{}", "tsconfig.json": "{}" });
			symlinkSync(tree.path("base.json"), tree.path("app/tsconfig.json"));

			expect(nearestTsConfig(tree.path("app/main.ts"))).toBe(tree.path("tsconfig.json"));
		});
	});

	describe("second lookup", () => {
		it("returns the cached config of a visited directory", () => {
			expect.assertions(1);

			tree = createFileTree({ "src/a/main.ts": "", "src/b.ts": "", "tsconfig.json": "{}" });
			nearestTsConfig(tree.path("src/a/main.ts"));

			expect(nearestTsConfig(tree.path("src/b.ts"))).toBe(tree.path("tsconfig.json"));
		});
	});

	describe("closer config added after a lookup", () => {
		let main: string;
		let rootConfig: string;
		let closerConfig: string;

		beforeEach(() => {
			const added = createFileTree({ "app/main.ts": "", "tsconfig.json": "{}" });

			tree = added;
			main = added.path("app/main.ts");
			rootConfig = added.path("tsconfig.json");
			closerConfig = added.path("app/tsconfig.json");

			nearestTsConfig(main);
			writeFileSync(closerConfig, "{}");
		});

		it("keeps the config found first during the turn", () => {
			expect.assertions(1);

			expect(nearestTsConfig(main)).toBe(rootConfig);
		});

		it("returns the closer config in the next turn", async () => {
			expect.assertions(1);

			await nextTurn();

			expect(nearestTsConfig(main)).toBe(closerConfig);
		});
	});
});
