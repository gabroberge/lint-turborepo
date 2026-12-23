import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, describe, expect, it } from "vitest";

import { createTypeScriptProject } from "./create-typescript-project";

describe(createTypeScriptProject, () => {
	let tree: FileTree | undefined = undefined;

	afterEach(() => {
		tree?.remove();
	});

	describe("baseUrl", () => {
		it("resolves bare imports below it", () => {
			expect.assertions(1);

			tree = createFileTree({
				"src/main.ts": "",
				"src/shared/value.ts": "",
				"tsconfig.json": JSON.stringify({ compilerOptions: { baseUrl: "src" } })
			});

			const project = createTypeScriptProject(ts, tree.path("tsconfig.json"));

			expect(
				project.resolveModule("shared/value", tree.path("src/main.ts")).resolvedModule?.resolvedFileName
			).toBe(tree.path("src/shared/value.ts"));
		});
	});

	describe("other compiler options", () => {
		// Like Sheriff: aliases are mapped separately, before TypeScript's resolution.
		it("ignores them, paths included", () => {
			expect.assertions(1);

			tree = createFileTree({
				"src/main.ts": "",
				"src/value.ts": "",
				"tsconfig.json": JSON.stringify({ compilerOptions: { paths: { "@value": ["src/value.ts"] } } })
			});

			const project = createTypeScriptProject(ts, tree.path("tsconfig.json"));

			expect(project.resolveModule("@value", tree.path("src/main.ts")).resolvedModule).toBeUndefined();
		});
	});
});
