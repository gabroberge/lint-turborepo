import type { FileTree } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { bothReport } from "../../testing/both-report";
import { lintWithBoth } from "../../testing/lint-with-both";
import { sheriffProject } from "../../testing/sheriff-project";
import { deepImportRule } from "./deep-import";

const deepImport = "Deep import is not allowed. Use the module's index.ts or path.";

describe("deep-import meta", () => {
	it("is deprecated and not recommended", () => {
		expect.assertions(1);

		expect([deepImportRule.meta?.deprecated, deepImportRule.meta?.docs?.recommended]).toStrictEqual([true, false]);
	});
});

describe("deep-import", () => {
	let tree: FileTree;

	afterEach(() => {
		tree.remove();
	});

	describe("with deep imports into barrel and barrel-less modules", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"sheriff.config.ts": lines(
					"export const config = {",
					"\tenableBarrelLess: true,",
					"\tmodules: { 'src/<domain>': 'domain' },",
					"\tdepRules: { '*': '*' }",
					"};"
				),
				"src/customers/index.ts": "export const customer = 1;",
				"src/customers/internal/repository.ts": "export const repository = 1;",
				"src/orders/internal/order.ts": "export const order = 1;",
				"src/shop/main.ts": lines(
					'import { repository } from "../customers/internal/repository";',
					'import { order } from "../orders/internal/order";',
					'import { customer } from "../customers";',
					'import "./missing";'
				)
			});
		});

		it("reports both with the legacy message, and unresolvable relative imports", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/shop/main.ts"), "deep-import")).toStrictEqual(
				bothReport(
					{ line: 1, message: deepImport },
					{ line: 2, message: deepImport },
					{ line: 4, message: "import ./missing cannot be resolved" }
				)
			);
		});
	});

	describe("without tsconfig.json", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"src/main.ts": 'import "./a";',
				"tsconfig.json": JSON.stringify({ extends: "./missing.json" })
			});
		});

		it("reports the user error", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/main.ts"), "deep-import")).toStrictEqual(
				bothReport({
					line: 1,
					message: `User Error: SH-010 - Cannot resolve path ./missing.json of "extends" property in ${tree.path("tsconfig.json")}. Please verify that the path exists.`
				})
			);
		});
	});
});
