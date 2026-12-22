import { isTypeOnlyImport } from "@gabroberge/oxlint-estree";
import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { importAsValue } from "./import-as-value";

const probe: Rule = {
	create(context) {
		return {
			ImportDeclaration(declaration) {
				const specifier = declaration.specifiers.find((candidate) => candidate.local.name === "Target");
				if (specifier === undefined || !isTypeOnlyImport({ declaration, specifier })) {
					return;
				}

				context.report({
					fix: (fixer) => importAsValue(fixer, context.sourceCode, { declaration, specifier }),
					message: "type-only",
					node: specifier
				});
			}
		};
	},
	meta: { fixable: "code" }
};

/** `code` once the binding named `Target` is imported as a value. */
function asValue(code: string): string {
	return lintAndFix(code, [singleRuleConfig("probe", "import-as-value", probe, "error")], "index.ts").output;
}

describe(importAsValue, () => {
	describe("when the specifier has an inline type", () => {
		it("removes the keyword of that specifier only", () => {
			expect.assertions(1);

			expect(asValue('import { type Other, type Target, Value } from "x";')).toBe(
				'import { type Other, Target, Value } from "x";'
			);
		});

		it("keeps the alias", () => {
			expect.assertions(1);

			expect(asValue('import { type Source as Target } from "x";')).toBe('import { Source as Target } from "x";');
		});
	});

	describe("when the declaration is `import type`", () => {
		it.each([
			["a sole named specifier", 'import type { Target } from "x";', 'import { Target } from "x";'],
			["a default specifier", 'import type Target from "x";', 'import Target from "x";'],
			["a namespace specifier", 'import type * as Target from "x";', 'import * as Target from "x";']
		])("removes the keyword of %s", (_, code, expected) => {
			expect.assertions(1);

			expect(asValue(code)).toBe(expected);
		});

		it("keeps the other specifiers type-only", () => {
			expect.assertions(1);

			expect(asValue('import type { First, Target, Source as Last } from "x";')).toBe(
				'import { type First, Target, type Source as Last } from "x";'
			);
		});
	});
});
