import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { UserError } from "../error";
import { aliasTarget } from "./alias-target";

describe(aliasTarget, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({ "src/app/index.ts": "", "src/shared.ts": "" });
	});

	afterEach(() => {
		tree.remove();
	});

	it("maps a wildcard alias to the directory of its first target", () => {
		expect.assertions(1);

		expect(aliasTarget(tree.root, undefined, "@app/*", ["src/app/*", "other/*"])).toBe(tree.path("src/app"));
	});

	it("resolves the target below the baseUrl", () => {
		expect.assertions(1);

		expect(aliasTarget(tree.root, "src", "@app", ["app/index.ts"])).toBe(tree.path("src/app/index.ts"));
	});

	it("adds the .ts extension to a target written without it", () => {
		expect.assertions(1);

		expect(aliasTarget(tree.root, undefined, "@shared", ["src/shared"])).toBe(tree.path("src/shared.ts"));
	});

	it("rejects a target that does not exist", () => {
		expect.assertions(1);

		expect(() => aliasTarget(tree.root, undefined, "@missing", ["src/missing.ts"])).toThrow(
			expect.objectContaining({ code: "SH-001" }) as UserError
		);
	});
});
