import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultConfiguration } from "./default-configuration";
import { readConfiguration } from "./read-configuration";

describe(readConfiguration, () => {
	let tree: FileTree;

	afterEach(() => {
		tree.remove();
	});

	describe("without sheriff.config.ts", () => {
		beforeEach(() => {
			tree = createFileTree({ "tsconfig.json": "{}" });
		});

		it("returns the defaults, marked as missing", () => {
			expect.assertions(1);

			expect(readConfiguration(ts, tree.root)).toStrictEqual({
				...defaultConfiguration,
				isConfigFileMissing: true
			});
		});
	});

	describe("with sheriff.config.ts", () => {
		beforeEach(() => {
			tree = createFileTree({ "sheriff.config.ts": "export const config = { excludeRoot: true };" });
		});

		it("returns the parsed config", () => {
			expect.assertions(1);

			expect(readConfiguration(ts, tree.root).excludeRoot).toBe(true);
		});
	});

	describe("sheriff.config.ts without a config export", () => {
		beforeEach(() => {
			tree = createFileTree({ "sheriff.config.ts": "export const other = 1;" });
		});

		it("reports that the file does not export config", () => {
			expect.assertions(1);

			expect(() => readConfiguration(ts, tree.root)).toThrow(/sheriff\.config\.ts does not export config$/u);
		});
	});
});
