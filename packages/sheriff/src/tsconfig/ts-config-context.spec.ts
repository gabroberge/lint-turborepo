import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, describe, expect, it } from "vitest";

import { tsConfigContext } from "./ts-config-context";

describe(tsConfigContext, () => {
	let tree: FileTree | undefined = undefined;

	afterEach(() => {
		tree?.remove();
	});

	describe("single config", () => {
		it("roots the project in its directory, without aliases or baseUrl", () => {
			expect.assertions(1);

			tree = createFileTree({ "tsconfig.json": "{}" });

			expect(tsConfigContext(ts, tree.path("tsconfig.json"))).toStrictEqual({
				baseUrl: undefined,
				paths: {},
				rootDirectory: tree.root
			});
		});
	});

	describe("extends chain", () => {
		it("roots the project at the last config and merges the aliases, the base winning", () => {
			expect.assertions(1);

			tree = createFileTree({
				"app/src/app.ts": "",
				"app/tsconfig.json": JSON.stringify({
					compilerOptions: { baseUrl: "src", paths: { "@app": ["app.ts"], "@shared": ["app.ts"] } },
					extends: "../tsconfig.base.json"
				}),
				"shared.ts": "",
				"tsconfig.base.json": JSON.stringify({
					compilerOptions: { baseUrl: ".", paths: { "@shared": ["shared.ts"] } }
				})
			});

			expect(tsConfigContext(ts, tree.path("app/tsconfig.json"))).toStrictEqual({
				baseUrl: tree.path("app/src"),
				paths: { "@app": tree.path("app/src/app.ts"), "@shared": tree.path("shared.ts") },
				rootDirectory: tree.root
			});
		});
	});
});
