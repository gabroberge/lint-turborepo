import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { readTsConfig } from "./read-ts-config";

describe(readTsConfig, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"tsconfig.json": lines("{", "\t// The base config", '\t"extends": "./base.json",', "}")
		});
	});

	afterEach(() => {
		tree.remove();
	});

	it("parses JSON with comments and trailing commas", () => {
		expect.assertions(1);

		expect(readTsConfig(ts, tree.path("tsconfig.json"))).toStrictEqual({ extends: "./base.json" });
	});
});
