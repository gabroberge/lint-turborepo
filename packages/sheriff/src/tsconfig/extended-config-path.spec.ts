import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { UserError } from "../error";
import { extendedConfigPath } from "./extended-config-path";

describe(extendedConfigPath, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"app/tsconfig.json": "{}",
			"node_modules/@scope/tsconfig/package.json": JSON.stringify({ name: "@scope/tsconfig" }),
			"node_modules/@scope/tsconfig/tsconfig.json": "{}",
			"tsconfig.base.json": "{}"
		});
	});

	afterEach(() => {
		tree.remove();
	});

	it("resolves a path relative to the extending config", () => {
		expect.assertions(1);

		expect(
			extendedConfigPath(
				ts,
				tree.path("app/tsconfig.json"),
				tree.path("app/tsconfig.json"),
				"../tsconfig.base.json",
				{}
			)
		).toBe(tree.path("tsconfig.base.json"));
	});

	it("resolves an alias to a file", () => {
		expect.assertions(1);

		expect(
			extendedConfigPath(ts, tree.path("app/tsconfig.json"), tree.path("app/tsconfig.json"), "@base", {
				"@base": tree.path("tsconfig.base.json")
			})
		).toBe(tree.path("tsconfig.base.json"));
	});

	it("rejects a path nothing resolves", () => {
		expect.assertions(1);

		expect(() =>
			extendedConfigPath(ts, tree.path("app/tsconfig.json"), tree.path("app/tsconfig.json"), "./missing.json", {})
		).toThrow(expect.objectContaining({ code: "SH-010" }) as UserError);
	});
});
