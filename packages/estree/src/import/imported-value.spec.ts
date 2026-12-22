import { lines, lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { importedValue } from "./imported-value";
import type { ImportedValue } from "./named-import-value";

/** What each expression statement of `code` resolves to, in source order. */
function importedValues(...code: string[]): (ImportedValue | null)[] {
	const found: (ImportedValue | null)[] = [];
	const probe: Rule = {
		create(context) {
			// `lintAndFix` lints the code more than once: keep the last run only.
			found.length = 0;

			return {
				ExpressionStatement(node) {
					found.push(importedValue(context.sourceCode, node.expression));
				}
			};
		}
	};

	lintAndFix(lines(...code), [singleRuleConfig("probe", "imported-value", probe, "error")], "index.ts");

	return found;
}

const injectable: ImportedValue = { name: "Injectable", source: "@nestjs/common" };

describe(importedValue, () => {
	describe("when the expression reads a value import", () => {
		it.each([
			["a named import", 'import { Injectable } from "@nestjs/common";', "Injectable;"],
			["an aliased import", 'import { Injectable as Service } from "@nestjs/common";', "Service;"],
			["a member of a namespace import", 'import * as nest from "@nestjs/common";', "nest.Injectable;"]
		])("returns the module and exported name of %s", (_, declaration, expression) => {
			expect.assertions(1);

			expect(importedValues(declaration, expression)).toStrictEqual([injectable]);
		});
	});

	describe("when the import is type-only", () => {
		it.each([
			["a type-only declaration", 'import type { Injectable } from "@nestjs/common";', "Injectable;"],
			["an inline type specifier", 'import { type Injectable } from "@nestjs/common";', "Injectable;"],
			["a type-only namespace", 'import type * as nest from "@nestjs/common";', "nest.Injectable;"]
		])("returns null for %s", (_, declaration, expression) => {
			expect.assertions(1);

			expect(importedValues(declaration, expression)).toStrictEqual([null]);
		});
	});

	describe("when a closer declaration shadows the import", () => {
		it("returns null inside the shadowing scope only", () => {
			expect.assertions(1);

			const values = importedValues(
				'import { Injectable } from "@nestjs/common";',
				"function register(Injectable: unknown): void {",
				"\tInjectable;",
				"}",
				"Injectable;"
			);

			expect(values).toStrictEqual([null, injectable]);
		});
	});

	describe("when the expression does not read a named export", () => {
		it.each([
			["a default import", 'import Injectable from "@nestjs/common";', "Injectable;"],
			["a member of a named import", 'import { Injectable } from "@nestjs/common";', "Injectable.name;"],
			["a computed member", 'import * as nest from "@nestjs/common";', 'nest["Injectable"];'],
			["a nested member", 'import * as nest from "@nestjs/common";', "nest.decorators.Injectable;"],
			["a call", 'import { Injectable } from "@nestjs/common";', "Injectable();"],
			["a local declaration", "const Injectable = () => undefined;", "Injectable;"]
		])("returns null for %s", (_, declaration, expression) => {
			expect.assertions(1);

			expect(importedValues(declaration, expression)).toStrictEqual([null]);
		});
	});
});
