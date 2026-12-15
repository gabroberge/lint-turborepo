import type { FileTree } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import { afterEach, describe, expect, it } from "vitest";

import { createFileAnalysis } from "../../analysis";
import { sheriffProject } from "../../testing/sheriff-project";
import { dependencyViolations } from "./dependency-violations";

describe(dependencyViolations, () => {
	let tree: FileTree | undefined = undefined;

	afterEach(() => {
		tree?.remove();
	});

	describe("without sheriff.config.ts", () => {
		it("returns null", () => {
			expect.assertions(1);

			tree = sheriffProject({ "src/main.ts": "" });

			expect(dependencyViolations(createFileAnalysis(tree.path("src/main.ts"), ""))).toBeNull();
		});
	});

	describe("with forbidden imports", () => {
		it("maps each one, by its last text, to its message", () => {
			expect.assertions(1);

			tree = sheriffProject({
				"sheriff.config.ts": lines(
					"export const config = {",
					"\tmodules: { 'src/<domain>': 'domain:<domain>' },",
					"\tdepRules: { 'domain:*': ({ from, to }) => from === to }",
					"};"
				),
				"src/customers/index.ts": "",
				"src/orders/index.ts": ""
			});

			const content = lines('import "../customers";', 'import "../customers/index";', 'import "./index";');

			expect(dependencyViolations(createFileAnalysis(tree.path("src/orders/index.ts"), content))).toStrictEqual(
				new Map([
					[
						"../customers/index",
						"module /src/orders cannot access /src/customers. Tag domain:orders has no clearance for tags domain:customers"
					]
				])
			);
		});
	});

	describe("with an importing module tagged by nothing", () => {
		it("returns no violation without tagging the imported modules", () => {
			expect.assertions(1);

			tree = sheriffProject({
				"sheriff.config.ts": lines(
					"export const config = {",
					"\tautoTagging: false,",
					"\tmodules: { 'src/orders': [] },",
					"\tdepRules: {}",
					"};"
				),
				"src/customers/index.ts": "",
				"src/orders/index.ts": ""
			});

			expect(
				dependencyViolations(createFileAnalysis(tree.path("src/orders/index.ts"), 'import "../customers";'))
			).toStrictEqual(new Map());
		});
	});
});
