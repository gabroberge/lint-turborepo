import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createTypeScriptProject } from "../resolution";
import { fileImports } from "./file-imports";

describe(fileImports, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "src/main.ts": "", "src/value.ts": "", "tsconfig.json": "{}" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("sorts the imports into resolved and unresolvable, skipping ignored extensions and libraries", () => {
		expect.assertions(1);

		const content = lines(
			'import { value } from "./value";',
			'export * from "./value.ts";',
			'import "./missing";',
			'import "./logo.svg";',
			'import "node:fs";'
		);
		const project = createTypeScriptProject(ts, tree.path("tsconfig.json"));

		expect(fileImports(ts, tree.path("src/main.ts"), content, project, ["svg"])).toStrictEqual({
			importedPaths: [tree.path("src/value.ts"), tree.path("src/value.ts")],
			rawImportByPath: new Map([[tree.path("src/value.ts"), "./value.ts"]]),
			unresolvableImports: new Set(["./missing", "node:fs"])
		});
	});
});
