import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { evaluateConfigFile } from "./evaluate-config-file";

describe(evaluateConfigFile, () => {
	let tree: FileTree;

	afterEach(() => {
		tree.remove();
	});

	describe("typeScript config", () => {
		beforeEach(() => {
			tree = createFileTree({
				"sheriff.config.ts": lines(
					"type Tag = string;",
					"const sameTag = ({ from, to }: { from: Tag; to: Tag }): boolean => from === to;",
					"export const config = { depRules: { '*': sameTag } };"
				)
			});
		});

		it("returns the config export, types and functions included", () => {
			expect.assertions(1);

			expect(evaluateConfigFile(ts, tree.path("sheriff.config.ts"))).toStrictEqual({
				depRules: { "*": expect.any(Function) as unknown }
			});
		});
	});

	describe("config importing a neighbor", () => {
		beforeEach(() => {
			tree = createFileTree({
				"rules.js": "module.exports = { depRules: { root: '*' } };",
				"sheriff.config.ts": "import { depRules } from './rules.js';\nexport const config = { depRules };"
			});
		});

		it("resolves the import from the config's directory", () => {
			expect.assertions(1);

			expect(evaluateConfigFile(ts, tree.path("sheriff.config.ts"))).toStrictEqual({ depRules: { root: "*" } });
		});
	});

	describe("no config export", () => {
		beforeEach(() => {
			tree = createFileTree({ "sheriff.config.ts": "export const other = 1;" });
		});

		it("returns undefined", () => {
			expect.assertions(1);

			expect(evaluateConfigFile(ts, tree.path("sheriff.config.ts"))).toBeUndefined();
		});
	});
});
