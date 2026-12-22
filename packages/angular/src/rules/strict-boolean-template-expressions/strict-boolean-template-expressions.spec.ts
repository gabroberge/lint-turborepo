import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { strictBooleanTemplateExpressionsRule } from "./strict-boolean-template-expressions";
import { componentSource } from "./testing/component-source";
import { fixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/strict-boolean-template-expressions";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(strictBooleanTemplateExpressionsRule, code, `${fixtureDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(strictBooleanTemplateExpressionsRule, code, `${fixtureDir}/${name}`);
}

describe("strict-boolean-template-expressions meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(strictBooleanTemplateExpressionsRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(strictBooleanTemplateExpressionsRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(strictBooleanTemplateExpressionsRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("strict-boolean-template-expressions", { timeout: 30_000 }, () => {
	describe("sound conditions", () => {
		it.each([
			["a boolean signal", "@if (open()) { <p></p> }"],
			["a string", "@if (title) { <p></p> }"],
			["a number", "@if (users.length) { <p></p> }"],
			["a nullable object with an alias", "@if (user; as current) { {{ current.name }} }"],
			["a nullable object from the async pipe", "@if (user$ | async; as current) { {{ current.name }} }"],
			["an explicit comparison", "@if (count() !== undefined) { <p></p> }"],
			["a default with ??", "{{ name ?? title }}"],
			["a negated nullable object", "{{ !user ? title : user.name }}"],
			["a value Angular types as any", "@if (anything || $any(count())) { <p></p> }"],
			["a nullable number that is interpolated", "{{ count() }}"],
			["a condition bound to NgIf", '<p *ngIf="user as current">{{ current.name }}</p>']
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("loose conditions", () => {
		it.each([
			[
				"a nullable number",
				"@if (count()) { <p></p> }",
				"The condition on `number | undefined` is ambiguous: it is false for `null` or `undefined`, and for `0` or `NaN`. Compare it explicitly, so the condition says which case it tests."
			],
			[
				"a nullable boolean",
				"@if (maybeOpen()) { <p></p> }",
				"The condition on `boolean | undefined` is ambiguous: it is false for `null` or `undefined`, and for `false`. Compare it explicitly, so the condition says which case it tests."
			],
			[
				"a nullable string",
				"{{ name || title }}",
				"The condition on `string | null` is ambiguous: it is false for `null` or `undefined`, and for an empty string. Compare it explicitly, so the condition says which case it tests."
			],
			[
				"a nullable number from the async pipe",
				"@if (count$ | async; as value) { {{ value }} }",
				"The condition on `number | null` is ambiguous: it is false for `null` or `undefined`, and for `0` or `NaN`. Compare it explicitly, so the condition says which case it tests."
			],
			[
				"a signal that is not called",
				"@if (open) { <p></p> }",
				"The condition on `WritableSignal<boolean>` is always true: such a value is never falsy. Compare it explicitly, or call it if it is a signal."
			],
			[
				"an object",
				"{{ owner ? owner.name : title }}",
				"The condition on `User` is always true: such a value is never falsy. Compare it explicitly, or call it if it is a signal."
			],
			[
				"null",
				"@if (nothing) { <p></p> }",
				"The condition on `null` is always false: such a value is never truthy. Compare explicitly the value the condition is meant to test."
			],
			[
				"a condition bound to NgIf",
				'<p *ngIf="count()"></p>',
				"The condition on `number | undefined` is ambiguous: it is false for `null` or `undefined`, and for `0` or `NaN`. Compare it explicitly, so the condition says which case it tests."
			],
			[
				"a when trigger of a @defer",
				"@defer (when name) { <p></p> }",
				"The condition on `string | null` is ambiguous: it is false for `null` or `undefined`, and for an empty string. Compare it explicitly, so the condition says which case it tests."
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports the expression that is the condition", () => {
			expect.assertions(1);

			const code = componentSource("template: `@if (open() && count()) { <p></p> }`");
			const position = offsetPosition(code, code.indexOf("count()) {"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 7 }]);
		});

		it("reports each loose operand of a condition", () => {
			expect.assertions(1);

			expect(lintInline("@if (count() || name) { <p></p> }")).toMatchObject([
				{ messageId: "ambiguous" },
				{ messageId: "ambiguous" }
			]);
		});

		it("reports a loose condition of a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[hidden]": "!count()" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ messageId: "ambiguous", ruleId }]);
		});

		it("leaves a condition of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(
				`/* eslint-disable ${ruleId} */`,
				componentSource("template: `@if (count()) { <p></p> }`")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a loose condition where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "\t@if (open && count) {", "\t}");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 15, endColumn: 20, endLine: 3, line: 3, messageId: "ambiguous" }
			]);
		});

		it("accepts a template file whose conditions are sound", () => {
			expect.assertions(1);

			expect(lintTemplate("@if (open) { <h1>{{ title }}</h1> }", "panel.html")).toStrictEqual([]);
		});

		it("leaves a condition that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				`<!-- eslint-disable-next-line ${ruleId} -->`,
				"{{ count ? 1 : 2 }}",
				"{{ count ? 1 : 2 }}"
			);

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once a condition that is loose in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("@if (count) { <p></p> }", "shared.html")).toMatchObject([
					{ messageId: "ambiguous" }
				]);
			});

			it("names the components in which a condition is loose, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("@if (total) { <p></p> }", "shared.html")).toMatchObject([
					{
						message:
							"The condition on `number | undefined` is ambiguous in `First`: it is false for `null` or `undefined`, and for `0` or `NaN`. Compare it explicitly, so the condition says which case it tests.",
						messageId: "ambiguousInComponents"
					}
				]);
			});
		});
	});
});
