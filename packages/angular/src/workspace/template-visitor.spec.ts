import * as templateParser from "@angular-eslint/template-parser";
import { eslintRule, lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Context, Rule } from "@oxlint/plugins";
import type { Linter } from "eslint";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { templateVisitor } from "./template-visitor";
import { workspaceFixture } from "./testing/workspace-fixture";

/** The components `templateVisitor` hands its check for each file it checks, when linting with `config`. */
function checkedComponents(file: string, config: (rule: Rule) => Linter.Config): string[][] {
	const checked: string[][] = [];
	const rule: Rule = {
		create: (context) =>
			templateVisitor(context, (contexts) => {
				checked.push(contexts.map((context_) => context_.component));
			})
	};

	lintAndFix(readFileSync(file, "utf8"), [config(rule)], file);

	return checked;
}

const typescriptConfig = (rule: Rule): Linter.Config => singleRuleConfig("test", "rule", rule, "error");
const templateConfig = (rule: Rule): Linter.Config => ({
	files: ["**/*.html"],
	languageOptions: { parser: templateParser },
	plugins: { test: { rules: { rule: eslintRule(rule) } } },
	rules: { "test/rule": "error" }
});

describe(templateVisitor, { timeout: 60_000 }, () => {
	it("checks a template file with the contexts of its components", () => {
		expect.assertions(1);

		expect(checkedComponents(`${workspaceFixture}/app/shared.html`, templateConfig)[0]).toStrictEqual([
			"First",
			"Second"
		]);
	});

	it("checks a TypeScript file that declares a component with its contexts", () => {
		expect.assertions(1);

		expect(checkedComponents(`${workspaceFixture}/app/inline.ts`, typescriptConfig)[0]).toStrictEqual(["Inline"]);
	});

	it("does not check a TypeScript file without a component", () => {
		expect.assertions(1);

		expect(checkedComponents(`${workspaceFixture}/app/model.ts`, typescriptConfig)).toStrictEqual([]);
	});

	it("skips a file a processor extracted from a component file", () => {
		expect.assertions(1);

		const context = {
			filename: "/app/card.ts/1_inline-template-card.ts-1.component.html",
			physicalFilename: "/app/card.ts"
		} as unknown as Context;

		expect(templateVisitor(context, () => undefined)).toStrictEqual({});
	});
});
