import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { projectContext } from "./project-context";

describe(projectContext, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"sheriff.config.ts": "export const config = { excludeRoot: true };",
			"src/main.ts": "",
			"tsconfig.json": "{}"
		});
	});

	afterEach(() => {
		tree.remove();
	});

	it("returns the project of the nearest tsconfig.json and its configuration", () => {
		expect.assertions(2);

		const { configuration, project } = projectContext(ts, tree.path("src/main.ts"));

		expect(project.rootDirectory).toBe(tree.root);
		expect(configuration.excludeRoot).toBe(true);
	});

	it("rejects a file that does not exist", () => {
		expect.assertions(1);

		expect(() => projectContext(ts, tree.path("src/missing.ts"))).toThrow(
			`FsPath: ${tree.path("src/missing.ts")} does not exist`
		);
	});

	it("rejects a relative path", () => {
		expect.assertions(1);

		expect(() => projectContext(ts, "src/main.ts")).toThrow("FsPath: src/main.ts is not absolute");
	});
});
