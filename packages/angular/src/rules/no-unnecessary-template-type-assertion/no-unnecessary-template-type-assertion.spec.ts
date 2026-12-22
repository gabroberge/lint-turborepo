import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { lintTemplateFileResult } from "../../testing/lint-template-file-result";
import { noUnnecessaryTemplateTypeAssertionRule } from "./no-unnecessary-template-type-assertion";
import { componentSource } from "./testing/component-source";
import { assertionFixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/no-unnecessary-template-type-assertion";

/** The template of the component of the fixture project once the fixes are applied. */
function fixedInline(template: string): string {
	const output = lint(componentSource(`template: \`${template}\``)).output;

	return output.slice(output.indexOf("template: `") + 11, output.indexOf("`\n})"));
}

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noUnnecessaryTemplateTypeAssertionRule, code, `${assertionFixtureDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noUnnecessaryTemplateTypeAssertionRule, code, `${assertionFixtureDir}/${name}`);
}

describe("no-unnecessary-template-type-assertion meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noUnnecessaryTemplateTypeAssertionRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noUnnecessaryTemplateTypeAssertionRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(noUnnecessaryTemplateTypeAssertionRule.meta?.schema).toStrictEqual([]);
	});

	it("fixes the code", () => {
		expect.assertions(1);

		expect(noUnnecessaryTemplateTypeAssertionRule.meta?.fixable).toBe("code");
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-unnecessary-template-type-assertion", { timeout: 30_000 }, () => {
	describe("necessary assertions", () => {
		it.each([
			["a nullable property", "{{ draft!.name }}"],
			["a nullable signal", "{{ user()!.name }}"],
			["a signal read that an `@if` does not narrow", "@if (user()) { {{ user()!.name }} }"],
			["a property that is optional", "{{ text! }}"],
			["an input that is optional", "{{ maybeCount()! }}"],
			["a safe navigation", "{{ draft?.name! }}"],
			["a value typed any", "{{ anything! }}"],
			["a value typed unknown", "{{ mystery! }}"],
			["a value of a type parameter", "{{ generic! }}"],
			["a value of a type parameter that may be nullish", "{{ bounded! }}"],
			["a value of a type parameter that is constrained to a non-nullable type", "{{ nonNullable! }}"],
			["a value that $any types as any", "{{ $any(owner)! }}"],
			["a property that an `@else` leaves nullable", "@if (draft) { } @else { {{ draft!.name }} }"],
			["a name Angular cannot resolve", "{{ missing! }}"],
			["a template without assertion", "{{ title() }}"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("unnecessary assertions", () => {
		it.each([
			[
				"a signal of a non-nullable type",
				"{{ title()! }}",
				"This `string` is never `null` or `undefined` where it is written. Remove the `!`."
			],
			[
				"a property that an `@if` narrows",
				"@if (draft) { {{ draft!.name }} }",
				"This `User` is never `null` or `undefined` where it is written. Remove the `!`."
			],
			[
				"the alias of an `@if`",
				"@if (user(); as current) { {{ current!.name }} }",
				"This `User` is never `null` or `undefined` where it is written. Remove the `!`."
			],
			[
				"a property of an object type",
				"{{ owner!.name }}",
				"This `User` is never `null` or `undefined` where it is written. Remove the `!`."
			],
			[
				"an assertion in a binding",
				'<p [title]="label!"></p>',
				"This `string` is never `null` or `undefined` where it is written. Remove the `!`."
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports the operand and its `!`", () => {
			expect.assertions(1);

			const code = componentSource("template: `<h1>{{ title()! }}</h1>`");
			const position = offsetPosition(code, code.indexOf("title()!"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 8 }]);
		});

		it("reports each unnecessary assertion", () => {
			expect.assertions(1);

			expect(lintInline("{{ title()! }} {{ draft!.name }} {{ owner! }}")).toMatchObject([
				{ messageId: "unnecessary" },
				{ messageId: "unnecessary" }
			]);
		});

		it("reports an unnecessary assertion of a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[title]": "label!" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ messageId: "unnecessary", ruleId }]);
		});

		it("leaves an assertion of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ title()! }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("fix", () => {
		it.each([
			["a signal of a non-nullable type", "{{ title()! }}", "{{ title() }}"],
			[
				"a property that an `@if` narrows",
				"@if (draft) { {{ draft!.name }} }",
				"@if (draft) { {{ draft.name }} }"
			],
			["a `!` that follows a space", "{{ title() ! }}", "{{ title()  }}"],
			["an assertion of an assertion", "{{ owner!! }}", "{{ owner }}"],
			["an assertion that stays necessary", "{{ title()! }} {{ draft!.name }}", "{{ title() }} {{ draft!.name }}"]
		])("removes the `!` of %s", (_name, template, expected) => {
			expect.assertions(1);

			expect(fixedInline(template)).toBe(expected);
		});

		it("leaves the code of a template written with escapes, whose offsets do not map", () => {
			expect.assertions(2);

			const code = componentSource("template: `\\u0020{{ title()! }}`");
			const { messages, output } = lint(code);

			expect(messages).toMatchObject([{ messageId: "unnecessary" }]);
			expect(output).toBe(code);
		});
	});

	describe("template files", () => {
		it("reports an assertion where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "\t<p>{{ title! }}</p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 8, endColumn: 14, endLine: 3, line: 3, messageId: "unnecessary" }
			]);
		});

		it("fixes the template file", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title! }}</h1>", "<p>{{ count! }}</p>");
			const { output } = lintTemplateFileResult(
				noUnnecessaryTemplateTypeAssertionRule,
				code,
				`${assertionFixtureDir}/panel.html`
			);

			expect(output).toBe(lines("<h1>{{ title }}</h1>", "<p>{{ count! }}</p>"));
		});

		it("accepts a template file whose assertions are necessary", () => {
			expect.assertions(1);

			expect(lintTemplate("<p>{{ count! }}</p>", "panel.html")).toStrictEqual([]);
		});

		it("leaves an assertion that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(`<!-- eslint-disable-next-line ${ruleId} -->`, "{{ title! }}", "{{ title! }}");

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once an assertion that is unnecessary in each of them, with its fix", () => {
				expect.assertions(2);

				const result = lintTemplateFileResult(
					noUnnecessaryTemplateTypeAssertionRule,
					"{{ open! }}",
					`${assertionFixtureDir}/shared.html`
				);

				expect(result.messages).toMatchObject([{ messageId: "unnecessary" }]);
				expect(result.output).toBe("{{ open }}");
			});

			it("names the components in which the assertion is unnecessary, and leaves it, when it is not in each", () => {
				expect.assertions(2);

				const result = lintTemplateFileResult(
					noUnnecessaryTemplateTypeAssertionRule,
					"{{ total! }}",
					`${assertionFixtureDir}/shared.html`
				);

				expect(result.messages).toMatchObject([
					{
						message:
							"This `number` is never `null` or `undefined` where it is written in `Second`. Remove the `!`.",
						messageId: "unnecessaryInComponents"
					}
				]);
				expect(result.output).toBe("{{ total! }}");
			});

			it("accepts an assertion that is necessary in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ count! }}", "shared.html")).toStrictEqual([]);
			});
		});
	});
});
