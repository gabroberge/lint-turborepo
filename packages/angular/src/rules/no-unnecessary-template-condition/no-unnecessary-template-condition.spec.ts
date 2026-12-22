import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noUnnecessaryTemplateConditionRule } from "./no-unnecessary-template-condition";
import { componentSource } from "./testing/component-source";
import { conditionFixtureDir, looseFixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/no-unnecessary-template-condition";

const FIX_TYPE =
	"or fix the type if it does not say the truth, as for a required input read before it is set or an array element without `noUncheckedIndexedAccess`.";

/** Lint `code` as the component file of the fixture project in `directory`, in place of its content on disk. */
function lint(code: string, directory = conditionFixtureDir): LintResult {
	return lintComponentFile(noUnnecessaryTemplateConditionRule, code, `${directory}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noUnnecessaryTemplateConditionRule, code, `${conditionFixtureDir}/${name}`);
}

describe("no-unnecessary-template-condition meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noUnnecessaryTemplateConditionRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noUnnecessaryTemplateConditionRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(noUnnecessaryTemplateConditionRule.meta?.schema).toStrictEqual([]);
	});

	it("is a suggestion without a fix", () => {
		expect.assertions(2);

		expect(noUnnecessaryTemplateConditionRule.meta?.type).toBe("suggestion");
		expect(noUnnecessaryTemplateConditionRule.meta?.fixable).toBeUndefined();
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-unnecessary-template-condition", { timeout: 30_000 }, () => {
	describe("necessary conditions and operators", () => {
		it.each([
			["a boolean signal", "@if (open()) { <p></p> }"],
			["a nullable object", "@if (draft) { {{ draft.name }} }"],
			["a signal read again in the block of an @if on it", "@if (user()) { @if (user()) { <p></p> } }"],
			["an object with an alias", "@if (form(); as current) { {{ current.name }} }"],
			["a safe read of a nullable value", "{{ draft?.name }}"],
			["a default for a nullable value", "{{ total ?? 0 }}"],
			["a null check of a nullable signal", "@if (user() !== null) { <p></p> }"],
			[
				"a signal comparison in an @if on the same comparison",
				"@if (status() === 'idle') { <button [disabled]=\"status() !== 'idle'\"></button> }"
			],
			["a comparison of a boolean with true", "{{ open() === true }}"],
			["a value Angular types as any", "@if (anything) { {{ anything?.name ?? label }} }"],
			["a type parameter", "@if (generic) { <p></p> }"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});

		it.each([
			["a union with a literal it does not hold", "@if (status() === 'nope') { <p></p> }"],
			["a number and a string", "@if (count === label) { <p></p> }"],
			["literals an @if narrowed apart", "@if (mode === 'view') { @if (mode === 'edit') { <p></p> } }"]
		])("leaves to TypeScript, which rejects it, a comparison of %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});

		it("accepts anything in a project without strictNullChecks", () => {
			expect.assertions(1);

			const code = componentSource("template: `@if (settings) { {{ settings?.name ?? label }} }`");

			expect(lint(code, looseFixtureDir).messages).toStrictEqual([]);
		});
	});

	describe("unnecessary conditions and operators", () => {
		it.each([
			[
				"a condition on false",
				"@if (legacyMode) { <p></p> }",
				`The condition on \`false\` is always false. Remove it, ${FIX_TYPE}`
			],
			[
				"a condition on an object",
				"{{ settings ? settings.name : label }}",
				`The condition on \`User\` is always true. Remove it, ${FIX_TYPE}`
			],
			[
				"a condition on a value an @if narrowed",
				"@if (draft) { {{ draft && draft.name }} }",
				`The condition on \`User\` is always true. Remove it, ${FIX_TYPE}`
			],
			[
				"a condition on null",
				"@if (nothing) { <p></p> }",
				`The condition on \`null\` is always false. Remove it, ${FIX_TYPE}`
			],
			[
				"a condition bound to NgIf",
				'<p *ngIf="settings"></p>',
				`The condition on \`User\` is always true. Remove it, ${FIX_TYPE}`
			],
			[
				"a ?. on a value never nullish",
				"{{ settings?.name }}",
				`This \`?.\` reads from \`User\`, which is never \`null\` or \`undefined\`. Remove the optional chaining, ${FIX_TYPE}`
			],
			[
				"a ?? on a value never nullish",
				"{{ settings.name ?? 'Untitled' }}",
				`The left operand of \`??\` is \`string\`, which is never \`null\` or \`undefined\`. Remove the \`??\` and its right operand, ${FIX_TYPE}`
			],
			[
				"a ?? on a value always nullish",
				"{{ missing ?? label }}",
				`The left operand of \`??\` is \`undefined\`, which is always \`null\` or \`undefined\`. Keep only the right operand, ${FIX_TYPE}`
			],
			[
				"a null check of a value never nullish",
				"@if (form() !== null) { <p></p> }",
				`This comparison of \`User\` with \`null\` is always true. Remove it, ${FIX_TYPE}`
			],
			[
				"a comparison an @if already made",
				"@if (mode === 'edit') { <button [disabled]=\"mode !== 'edit'\"></button> }",
				`This comparison of \`"edit"\` with \`"edit"\` is always false. Remove it, ${FIX_TYPE}`
			],
			[
				"a read compared with itself",
				"{{ label === label }}",
				`This comparison of \`string\` with \`string\` is always true. Remove it, ${FIX_TYPE}`
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports a ?. from the operator to the end of the read", () => {
			expect.assertions(1);

			const code = componentSource("template: `{{ settings?.name }}`");
			const position = offsetPosition(code, code.indexOf("?.name"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 6 }]);
		});

		it("reports the operand that is the condition", () => {
			expect.assertions(1);

			const code = componentSource("template: `@if (open() && settings) { <p></p> }`");
			const position = offsetPosition(code, code.indexOf("settings) {"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 8 }]);
		});

		it("reports each finding of an expression", () => {
			expect.assertions(1);

			expect(lintInline("{{ settings?.nickname ?? (settings === null) }}")).toMatchObject([
				{ messageId: "unnecessaryOptionalChain" },
				{ messageId: "constantComparison" }
			]);
		});

		it("reports a condition of a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[hidden]": "!settings" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ messageId: "alwaysTruthy", ruleId }]);
		});

		it("leaves a finding of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ settings?.name }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a finding where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "\t<p>{{ settings?.title }}</p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 16, endColumn: 23, endLine: 3, line: 3, messageId: "unnecessaryOptionalChain" }
			]);
		});

		it("accepts a template file whose conditions are necessary", () => {
			expect.assertions(1);

			expect(lintTemplate("@if (draft) { <h1>{{ draft.text }}</h1> }", "panel.html")).toStrictEqual([]);
		});

		it("leaves a finding that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				`<!-- eslint-disable-next-line ${ruleId} -->`,
				"{{ settings ? 1 : 2 }}",
				"{{ settings ? 1 : 2 }}"
			);

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once a finding that holds in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("@if (draft) { {{ draft?.text }} }", "shared.html")).toMatchObject([
					{ messageId: "unnecessaryOptionalChain" }
				]);
			});

			it("names the components in which a finding holds, when it does not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("@if (settings) { <p></p> }", "shared.html")).toMatchObject([
					{
						message: `The condition on \`{ title: string; }\` is always true in \`First\`. Remove it, ${FIX_TYPE}`,
						messageId: "alwaysTruthyInComponents"
					}
				]);
			});
		});
	});
});
