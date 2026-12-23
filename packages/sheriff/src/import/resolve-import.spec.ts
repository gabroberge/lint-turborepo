import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { TypeScriptProject } from "../resolution";
import { createTypeScriptProject } from "../resolution";
import { resolveImport } from "./resolve-import";

describe(resolveImport, () => {
	let tree: FileTree;
	let project: TypeScriptProject;

	beforeEach(() => {
		tree = createFileTree({
			"app/src/main.ts": "",
			"app/src/value.ts": "",
			"app/tsconfig.json": JSON.stringify({ compilerOptions: { paths: { "@value": ["src/value.ts"] } } }),
			"node_modules/library/index.d.ts": "export {};",
			"node_modules/library/package.json": JSON.stringify({ name: "library", types: "index.d.ts" }),
			"outside.ts": ""
		});
		project = createTypeScriptProject(ts, tree.path("app/tsconfig.json"));
	});

	afterEach(() => {
		tree.remove();
	});

	it("resolves a relative import to a project file", () => {
		expect.assertions(1);

		expect(resolveImport(tree.path("app/src/main.ts"), "./value", project)).toStrictEqual({
			kind: "project",
			path: tree.path("app/src/value.ts")
		});
	});

	it("resolves an alias to a project file", () => {
		expect.assertions(1);

		expect(resolveImport(tree.path("app/src/main.ts"), "@value", project)).toStrictEqual({
			kind: "project",
			path: tree.path("app/src/value.ts")
		});
	});

	it("recognizes an external library", () => {
		expect.assertions(1);

		expect(resolveImport(tree.path("app/src/main.ts"), "library", project)).toStrictEqual({ kind: "external" });
	});

	it("reports what TypeScript cannot resolve", () => {
		expect.assertions(1);

		expect(resolveImport(tree.path("app/src/main.ts"), "./missing", project)).toStrictEqual({
			kind: "unresolvable"
		});
	});

	it("rejects a project file outside the root", () => {
		expect.assertions(1);

		expect(() => resolveImport(tree.path("app/src/main.ts"), "../../outside", project)).toThrow(
			`${tree.path("outside.ts")} is outside of root ${tree.path("app")}`
		);
	});
});
