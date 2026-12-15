import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ensurePluginBuild } from "./ensure-plugin-build";
import type { FileTree } from "./file-tree";
import { createFileTree } from "./file-tree";

describe(ensurePluginBuild, () => {
	let tree: FileTree;

	afterEach(() => {
		tree.remove();
	});

	describe("already built", () => {
		beforeEach(() => {
			tree = createFileTree({ "dist/index.mjs": "export default {};\n", "package.json": "{}" });
		});

		it("keeps the existing build", () => {
			expect.assertions(1);

			ensurePluginBuild(tree.root);

			expect(readFileSync(tree.path("dist/index.mjs"), "utf8")).toBe("export default {};\n");
		});
	});

	describe("not built", () => {
		beforeEach(() => {
			tree = createFileTree({
				"package.json": JSON.stringify({
					scripts: { build: "mkdir -p dist && echo built > dist/index.mjs" }
				})
			});
		});

		it("runs the package's build script", () => {
			expect.assertions(1);

			ensurePluginBuild(tree.root);

			expect(readFileSync(tree.path("dist/index.mjs"), "utf8")).toBe("built\n");
		});
	});

	describe("failing build", () => {
		beforeEach(() => {
			tree = createFileTree({
				"package.json": JSON.stringify({ scripts: { build: "echo 'cannot compile' >&2 && exit 1" } })
			});
		});

		it("reports the build's error output", () => {
			expect.assertions(1);

			expect(() => {
				ensurePluginBuild(tree.root);
			}).toThrow("cannot compile");
		});
	});
});
