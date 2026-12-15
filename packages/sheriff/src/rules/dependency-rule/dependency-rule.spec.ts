import type { FileTree } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { bothReport } from "../../testing/both-report";
import { lintWithBoth } from "../../testing/lint-with-both";
import { sheriffProject } from "../../testing/sheriff-project";
import { dependencyRule } from "./dependency-rule";

const domains = lines(
	"export const config = {",
	"\tmodules: { 'src/<domain>': 'domain:<domain>' },",
	"\tdepRules: { root: '*', 'domain:*': ({ from, to }) => from === to }",
	"};"
);

const barrelModules: Record<string, string> = {
	"src/customers/index.ts": "export const customer = 1;",
	"src/customers/internal/repository.ts": "export const repository = 1;"
};

const ordersCannotAccessCustomers =
	"module /src/orders cannot access /src/customers. Tag domain:orders has no clearance for tags domain:customers";

describe("dependency-rule meta", () => {
	it("errors by default and is recommended", () => {
		expect.assertions(1);

		expect([dependencyRule.defaultSeverity, dependencyRule.meta?.docs?.recommended]).toStrictEqual(["error", true]);
	});
});

describe("dependency-rule", () => {
	let tree: FileTree;

	afterEach(() => {
		tree.remove();
	});

	describe("without sheriff.config.ts", () => {
		beforeEach(() => {
			tree = sheriffProject({
				...barrelModules,
				"src/orders/index.ts": lines('import { customer } from "../customers";', 'import "./missing";')
			});
		});

		it("reports nothing, not even unresolvable imports", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/orders/index.ts"), "dependency-rule")).toStrictEqual(bothReport());
		});
	});

	describe("with an import of a module the tags forbid", () => {
		beforeEach(() => {
			tree = sheriffProject({
				...barrelModules,
				"sheriff.config.ts": domains,
				"src/orders/index.ts": lines(
					'import { customer } from "../customers";',
					'export * from "../customers/internal/repository";',
					'const lazy = import("../customers");',
					'import "node:fs";',
					"export const order = { customer, lazy };"
				)
			});
		});

		it("reports each import and re-export of that module", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/orders/index.ts"), "dependency-rule")).toStrictEqual(
				bothReport(
					{ line: 1, message: ordersCannotAccessCustomers },
					{ line: 2, message: ordersCannotAccessCustomers },
					{ line: 3, message: ordersCannotAccessCustomers }
				)
			);
		});

		it("allows imports within the module", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/customers/index.ts"), "dependency-rule")).toStrictEqual(bothReport());
		});
	});

	describe("with an unresolvable relative import", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"sheriff.config.ts": "export const config = { depRules: { '*': '*' } };",
				"src/main.ts": lines('import "./missing";', 'import "missing-package";')
			});
		});

		it("reports the relative import only", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/main.ts"), "dependency-rule")).toStrictEqual(
				bothReport({ line: 1, message: "import ./missing cannot be resolved" })
			);
		});
	});

	describe("with tags from placeholders, regular expressions, nesting and functions", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"sheriff.config.ts": lines(
					"export const config = {",
					"\tmodules: {",
					"\t\t'src/<domain>': {",
					"\t\t\t'/^feat-(.+)$/': (_, { regexMatch }) => ['type:feature', `name:${regexMatch[1]}`],",
					"\t\t\t'data': ({ domain }) => `data:${domain}`",
					"\t\t}",
					"\t},",
					"\tdepRules: {",
					"\t\t'type:feature': ['data:*', 'type:feature'],",
					"\t\t'name:pay': [],",
					"\t\t'name:report': 'data:*',",
					"\t\t'data:*': null,",
					"\t\troot: '*',",
					"\t\tnoTag: '*'",
					"\t}",
					"};"
				),
				"src/billing/data/index.ts": "export const invoices = 1;",
				"src/billing/feat-pay/index.ts": lines(
					'import { invoices } from "../data";',
					'import { report } from "../feat-report";'
				),
				"src/billing/feat-report/index.ts": 'import { invoices } from "../data";\nexport const report = 1;',
				"src/billing/misc/index.ts": 'import { invoices } from "../data";'
			});
		});

		it("allows a dependency when every tag of the importing module has clearance", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/billing/feat-report/index.ts"), "dependency-rule")).toStrictEqual(
				bothReport()
			);
		});

		it("reports the first tag of the importing module without clearance", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/billing/feat-pay/index.ts"), "dependency-rule")).toStrictEqual(
				bothReport(
					{
						line: 1,
						message:
							"module /src/billing/feat-pay cannot access /src/billing/data. Tag name:pay has no clearance for tags data:billing"
					},
					{
						line: 2,
						message:
							"module /src/billing/feat-pay cannot access /src/billing/feat-report. Tag name:pay has no clearance for tags type:feature, name:report"
					}
				)
			);
		});

		it("tags a module that no matcher tags as noTag", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/billing/misc/index.ts"), "dependency-rule")).toStrictEqual(bothReport());
		});
	});

	describe("with a tag that has no dependency rule", () => {
		beforeEach(() => {
			tree = sheriffProject({
				...barrelModules,
				"sheriff.config.ts": lines(
					"export const config = {",
					"\tmodules: { 'src/<domain>': 'domain:<domain>' },",
					"\tdepRules: { root: '*' }",
					"};"
				),
				"src/orders/index.ts": lines('import { customer } from "../customers";', 'import "../customers";')
			});
		});

		it("reports the user error once, on the first import", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/orders/index.ts"), "dependency-rule")).toStrictEqual(
				bothReport({
					line: 1,
					message:
						"User Error: SH-002 - No dependency rule for tag 'domain:orders' found in sheriff.config.ts"
				})
			);
		});
	});

	describe("with autoTagging off and an untagged module", () => {
		beforeEach(() => {
			tree = sheriffProject({
				...barrelModules,
				"sheriff.config.ts": lines(
					"export const config = {",
					"\tautoTagging: false,",
					"\tmodules: { 'src/customers': 'domain' },",
					"\tdepRules: { '*': '*' }",
					"};"
				),
				"src/orders/index.ts": 'import { customer } from "../customers";'
			});
		});

		it("reports the missing tag", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/orders/index.ts"), "dependency-rule")).toStrictEqual(
				bothReport({
					line: 1,
					message: `User Error: SH-003 - No assigned Tag for '${tree.path("src/orders")}' in sheriff.config.ts`
				})
			);
		});
	});

	describe.each([
		[
			"tagging and modules",
			"{ tagging: {}, modules: {}, depRules: {} }",
			"SH-008 - sheriff.config.ts contains both tagging and modules. Use only modules."
		],
		[
			"autoTagging off without modules",
			"{ autoTagging: false, depRules: {} }",
			"SH-007 - sheriff.config.ts must have either modules or autoTagging set to true"
		],
		[
			"entryFile and entryPoints",
			"{ entryFile: 'a.ts', entryPoints: { a: 'a.ts' }, depRules: {} }",
			"SH-011 - sheriff.config.ts contains both entryFile and entryPoints. Use only one of them."
		],
		[
			"empty entryPoints",
			"{ entryPoints: {}, depRules: {} }",
			"SH-012 - No entryPoints defined in sheriff.config.ts."
		]
	])("with %s", (_, config, error) => {
		beforeEach(() => {
			tree = sheriffProject({
				...barrelModules,
				"sheriff.config.ts": `export const config = ${config};`,
				"src/orders/index.ts": 'import { customer } from "../customers";'
			});
		});

		it("reports the user error", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/orders/index.ts"), "dependency-rule")).toStrictEqual(
				bothReport({ line: 1, message: `User Error: ${error}` })
			);
		});
	});

	describe("with an invalid path alias", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"src/main.ts": 'import { a } from "./a";',
				"tsconfig.json": JSON.stringify({ compilerOptions: { paths: { "@missing": ["src/missing.ts"] } } })
			});
		});

		it("reports the user error even without sheriff.config.ts", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/main.ts"), "dependency-rule")).toStrictEqual(
				bothReport({
					line: 1,
					message:
						"User Error: SH-001 - invalid path mapping detected: @missing: src/missing.ts. Please verify that the path exists."
				})
			);
		});
	});

	describe("with ignoreFileExtensions", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"sheriff.config.ts":
					"export const config = { depRules: {}, ignoreFileExtensions: (defaults) => defaults.filter((extension) => extension !== 'css') };",
				"src/main.ts": lines('import "./styles.css";', 'import "./logo.svg";')
			});
		});

		it("resolves the extensions removed from the list", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/main.ts"), "dependency-rule")).toStrictEqual(
				bothReport({ line: 1, message: "import ./styles.css cannot be resolved" })
			);
		});
	});
});
