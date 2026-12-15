import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { ResolveModule } from "./resolve-module";
import { resolvePotentialTsPath } from "./resolve-potential-ts-path";

describe(resolvePotentialTsPath, () => {
	let tree: FileTree;
	let resolveModule: ResolveModule;

	beforeEach(() => {
		tree = createFileTree({ "src/app/index.ts": "", "src/app/user.ts": "", "src/main.ts": "" });
		resolveModule = (moduleName) => ts.resolveModuleName(moduleName, tree.path("src/main.ts"), {}, ts.sys);
	});

	afterEach(() => {
		tree.remove();
	});

	it("maps an exact alias to its file", () => {
		expect.assertions(1);

		expect(resolvePotentialTsPath("@app", { "@app": tree.path("src/app/index.ts") }, resolveModule)).toBe(
			tree.path("src/app/index.ts")
		);
	});

	it("resolves a wildcard alias with TypeScript", () => {
		expect.assertions(1);

		expect(resolvePotentialTsPath("@app/user", { "@app/*": tree.path("src/app") }, resolveModule)).toBe(
			tree.path("src/app/user.ts")
		);
	});

	it("resolves an alias to a directory through its index", () => {
		expect.assertions(1);

		expect(resolvePotentialTsPath("@app", { "@app": tree.path("src/app") }, resolveModule)).toBe(
			tree.path("src/app/index.ts")
		);
	});

	it("returns undefined when no alias applies", () => {
		expect.assertions(1);

		expect(resolvePotentialTsPath("./main", { "@app": tree.path("src/app") }, resolveModule)).toBeUndefined();
	});
});
