import type { FileTree } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { bothReport } from "../../testing/both-report";
import { lintWithBoth } from "../../testing/lint-with-both";
import { sheriffProject } from "../../testing/sheriff-project";
import { encapsulationRule } from "./encapsulation";

const barrelModules: Record<string, string> = {
	"src/customers/index.ts": "export const customer = 1;",
	"src/customers/internal/repository.ts": "export const repository = 1;"
};

const barrelLess = (options: string): string =>
	`export const config = { enableBarrelLess: true, ${options} modules: { 'src/<domain>': 'domain' }, depRules: { '*': '*' } };`;

const deepImport = (importCommand: string): string =>
	`'${importCommand}' is a deep import from a barrel module. Use the module's barrel file (index.ts) instead.`;

const encapsulated = (importCommand: string): string => `'${importCommand}' cannot be imported. It is encapsulated.`;

describe("encapsulation meta", () => {
	it("errors by default and is recommended", () => {
		expect.assertions(1);

		expect([encapsulationRule.defaultSeverity, encapsulationRule.meta?.docs?.recommended]).toStrictEqual([
			"error",
			true
		]);
	});
});

describe("encapsulation", () => {
	let tree: FileTree;

	afterEach(() => {
		tree.remove();
	});

	describe("without sheriff.config.ts", () => {
		beforeEach(() => {
			tree = sheriffProject({
				...barrelModules,
				"src/app/main.ts": lines(
					'import { repository } from "../customers/internal/repository";',
					'import { customer } from "../customers";',
					'import { missing } from "./missing";',
					'import "missing-package";'
				)
			});
		});

		it("checks barrel modules with the defaults, and reports unresolvable relative imports", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/app/main.ts"), "encapsulation")).toStrictEqual(
				bothReport(
					{ line: 1, message: deepImport("../customers/internal/repository") },
					{ line: 3, message: "import ./missing cannot be resolved" }
				)
			);
		});
	});

	describe("with deep imports written as re-exports and dynamic imports", () => {
		beforeEach(() => {
			tree = sheriffProject({
				...barrelModules,
				"src/app/main.ts": lines(
					'export * from "../customers/internal/repository";',
					'export { repository } from "../customers/internal/repository";',
					'const lazy = import("../customers/internal/repository");',
					"export { lazy };"
				)
			});
		});

		it("reports each of them", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/app/main.ts"), "encapsulation")).toStrictEqual(
				bothReport(
					{ line: 1, message: deepImport("../customers/internal/repository") },
					{ line: 2, message: deepImport("../customers/internal/repository") },
					{ line: 3, message: deepImport("../customers/internal/repository") }
				)
			);
		});
	});

	describe("with barrel-less modules", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"sheriff.config.ts": barrelLess(""),
				"src/customers/api.ts": "export const api = 1;",
				"src/customers/internal/repository.ts": "export const repository = 1;",
				"src/orders/order.ts": lines(
					'import { api } from "../customers/api";',
					'import { repository } from "../customers/internal/repository";',
					'import { shared } from "../shared";'
				),
				"src/shared.ts": "export const shared = 1;"
			});
		});

		// The root module has no barrel, so outside its encapsulated folder its files are exposed like any barrel-less module.
		it("reports imports of encapsulated files, but not of the root module", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/orders/order.ts"), "encapsulation")).toStrictEqual(
				bothReport({ line: 2, message: encapsulated("../customers/internal/repository") })
			);
		});
	});

	describe("with barrel modules only, importing the root module", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"src/customers/index.ts": 'export { shared } from "../shared";',
				"src/shared.ts": "export const shared = 1;"
			});
		});

		it("reports the root module as encapsulated", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/customers/index.ts"), "encapsulation")).toStrictEqual(
				bothReport({ line: 1, message: encapsulated("../shared") })
			);
		});
	});

	describe("with excludeRoot", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"sheriff.config.ts": "export const config = { excludeRoot: true, depRules: { '*': '*' } };",
				"src/customers/index.ts": 'export { shared } from "../shared";',
				"src/shared.ts": "export const shared = 1;"
			});
		});

		it("allows imports of the root module", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/customers/index.ts"), "encapsulation")).toStrictEqual(bothReport());
		});
	});

	describe("with a regular expression encapsulation pattern", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"sheriff.config.ts": barrelLess("encapsulationPattern: /^(private|internal)\\//,"),
				"src/customers/api.ts": "export const api = 1;",
				"src/customers/internal/repository.ts": "export const repository = 1;",
				"src/customers/private/secret.ts": "export const secret = 1;",
				"src/orders/order.ts": lines(
					'import { repository } from "../customers/internal/repository";',
					'import { secret } from "../customers/private/secret";',
					'import { api } from "../customers/api";'
				)
			});
		});

		it("reports the files matching the pattern", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/orders/order.ts"), "encapsulation")).toStrictEqual(
				bothReport(
					{ line: 1, message: encapsulated("../customers/internal/repository") },
					{ line: 2, message: encapsulated("../customers/private/secret") }
				)
			);
		});
	});

	describe("with the deprecated encapsulatedFolderNameForBarrelLess", () => {
		beforeEach(() => {
			tree = sheriffProject({
				"sheriff.config.ts": barrelLess("encapsulatedFolderNameForBarrelLess: 'hidden',"),
				"src/customers/hidden/repository.ts": "export const repository = 1;",
				"src/customers/internal/api.ts": "export const api = 1;",
				"src/orders/order.ts": lines(
					'import { repository } from "../customers/hidden/repository";',
					'import { api } from "../customers/internal/api";'
				)
			});
		});

		it("encapsulates that folder instead of internal", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/orders/order.ts"), "encapsulation")).toStrictEqual(
				bothReport({ line: 1, message: encapsulated("../customers/hidden/repository") })
			);
		});
	});

	describe("with path aliases from an extended config", () => {
		beforeEach(() => {
			tree = sheriffProject({
				...barrelModules,
				"src/app/main.ts": lines(
					'import { customer } from "@customers";',
					'import { repository } from "@customers/internal/repository";'
				),
				"tsconfig.base.json": JSON.stringify({
					compilerOptions: {
						paths: { "@customers": ["src/customers/index.ts"], "@customers/*": ["src/customers/*"] }
					}
				}),
				"tsconfig.json": JSON.stringify({ extends: "./tsconfig.base.json" })
			});
		});

		it("resolves imports through the aliases", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/app/main.ts"), "encapsulation")).toStrictEqual(
				bothReport({ line: 2, message: deepImport("@customers/internal/repository") })
			);
		});
	});

	describe("with an invalid sheriff.config.ts", () => {
		beforeEach(() => {
			tree = sheriffProject({
				...barrelModules,
				"sheriff.config.ts": "export const config = { tagging: {}, modules: {}, depRules: {} };",
				"src/app/main.ts": lines('import { customer } from "../customers";', 'import "../customers";')
			});
		});

		it("reports the user error once, on the first import", () => {
			expect.assertions(1);

			expect(lintWithBoth(tree.path("src/app/main.ts"), "encapsulation")).toStrictEqual(
				bothReport({
					line: 1,
					message:
						"User Error: SH-008 - sheriff.config.ts contains both tagging and modules. Use only modules."
				})
			);
		});
	});
});
