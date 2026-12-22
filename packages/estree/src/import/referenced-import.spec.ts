import { lines, lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { ImportBinding } from "./import-binding";
import { referencedImport } from "./referenced-import";

/** The source of the import each reference to `Injectable` in `code` resolves to, in source order. */
function importSources(...code: string[]): (string | null)[] {
	const found: (ImportBinding | null)[] = [];
	const probe: Rule = {
		create(context) {
			// `lintAndFix` lints the code more than once: keep the last run only.
			found.length = 0;

			return {
				ExpressionStatement(node) {
					if (node.expression.type === "Identifier") {
						found.push(referencedImport(context.sourceCode, node.expression));
					}
				}
			};
		}
	};

	lintAndFix(lines(...code), [singleRuleConfig("probe", "referenced-import", probe, "error")], "index.ts");

	return found.map((binding) => binding?.declaration.source.value ?? null);
}

describe(referencedImport, () => {
	describe("when the identifier refers to an import", () => {
		it("returns the import from the module scope", () => {
			expect.assertions(1);

			expect(importSources('import { Injectable } from "@nestjs/common";', "Injectable;")).toStrictEqual([
				"@nestjs/common"
			]);
		});

		it("returns the import from a nested scope", () => {
			expect.assertions(1);

			const sources = importSources(
				'import { Injectable } from "@nestjs/common";',
				"function register(): void {",
				"\tInjectable;",
				"}"
			);

			expect(sources).toStrictEqual(["@nestjs/common"]);
		});
	});

	describe("when a closer declaration shadows the import", () => {
		it("returns null inside the shadowing scope only", () => {
			expect.assertions(1);

			const sources = importSources(
				'import { Injectable } from "@nestjs/common";',
				"function register(Injectable: unknown): void {",
				"\tInjectable;",
				"}",
				"Injectable;"
			);

			expect(sources).toStrictEqual([null, "@nestjs/common"]);
		});
	});

	describe("when the identifier does not refer to an import", () => {
		it.each([
			["a local declaration", "const Injectable = () => undefined;"],
			["an undeclared name", ""]
		])("returns null for %s", (_, declaration) => {
			expect.assertions(1);

			expect(importSources(declaration, "Injectable;")).toStrictEqual([null]);
		});
	});
});
