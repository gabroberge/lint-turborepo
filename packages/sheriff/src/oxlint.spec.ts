import type { FileTree } from "@gabroberge/oxlint-testing";
import { createFileTree, lines } from "@gabroberge/oxlint-testing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { lintWithOxlint } from "./testing/lint-with-oxlint";

describe("sheriff plugin under oxlint", () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"sheriff.config.ts": lines(
				"export const config = {",
				"\tmodules: { 'src/<domain>': 'domain:<domain>' },",
				"\tdepRules: { root: '*', 'domain:*': ({ from, to }) => from === to }",
				"};"
			),
			"src/customers/index.ts": "export const customer = 1;",
			"src/customers/internal/repository.ts": "export const repository = 1;",
			"src/orders/index.ts": lines(
				'import { customer } from "../customers";',
				'import { repository } from "../customers/internal/repository";',
				"export const order = { customer, repository };"
			),
			"src/shop/index.ts": lines('import { customer } from "../customers";', "export const shop = customer;"),
			"tsconfig.json": "{}"
		});
	});

	afterEach(() => {
		tree.remove();
	});

	it("reports each file's violations with Sheriff's messages", () => {
		expect.assertions(1);

		const dependency = (domain: string): string =>
			`module /src/${domain} cannot access /src/customers. Tag domain:${domain} has no clearance for tags domain:customers`;

		const reports = lintWithOxlint(tree.root, ["src/orders/index.ts", "src/shop/index.ts"]);

		expect(new Set(reports)).toStrictEqual(
			new Set([
				{ code: "sheriff(dependency-rule)", line: 1, message: dependency("orders") },
				{ code: "sheriff(dependency-rule)", line: 2, message: dependency("orders") },
				{
					code: "sheriff(encapsulation)",
					line: 2,
					message:
						"'../customers/internal/repository' is a deep import from a barrel module. Use the module's barrel file (index.ts) instead."
				},
				{
					code: "sheriff(deep-import)",
					line: 2,
					message: "Deep import is not allowed. Use the module's index.ts or path."
				},
				{ code: "sheriff(dependency-rule)", line: 1, message: dependency("shop") }
			])
		);
	});
});
