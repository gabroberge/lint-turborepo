import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noDeprecatedTemplateApiRule } from "./no-deprecated-template-api";
import { componentSource } from "./testing/component-source";
import { fixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/no-deprecated-template-api";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noDeprecatedTemplateApiRule, code, `${fixtureDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noDeprecatedTemplateApiRule, code, `${fixtureDir}/${name}`);
}

describe("no-deprecated-template-api meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noDeprecatedTemplateApiRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noDeprecatedTemplateApiRule.meta?.docs?.recommended).toBe(false);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-deprecated-template-api", { timeout: 30_000 }, () => {
	describe("current APIs", () => {
		it.each([
			["a member of the component", "{{ title() }}{{ count }}"],
			["a member of a value", "{{ account.name }}"],
			["a method called by a handler", '<button (click)="save()"></button>'],
			["a component, its inputs and its outputs", '<app-card [size]="count" (closed)="save()" />'],
			["a directive and its input", '<p appTip="x"></p>'],
			["a pipe", "{{ title() | label }}"],
			["a pipe with one deprecated overload of `transform`", "{{ count | format }}"],
			["a name the template declares", "@let name = title(); {{ name }}"],
			["a component that hosts a deprecated directive", "<app-hosting />"],
			["the properties and events of an element", '<button [disabled]="true" (click)="save()"></button>']
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("deprecated APIs", () => {
		it.each([
			["a member of the component", "{{ heading() }}", "`heading` is deprecated: Use `title` instead."],
			["a member whose tag gives no reason", "{{ legacy }}", "`legacy` is deprecated."],
			["a member of a value", "{{ account.login }}", "`login` is deprecated: Use `name` instead."],
			[
				"a method called by a handler",
				'<button (click)="submit()"></button>',
				"`submit` is deprecated: Use `save` instead."
			],
			[
				"a member read by an @if condition",
				"@if (heading()) { <p></p> }",
				"`heading` is deprecated: Use `title` instead."
			],
			["a component", "<app-old-card />", "The component `OldCard` is deprecated: Use `app-card` instead."],
			["a directive", '<p appOldTip="x"></p>', "The directive `OldTip` is deprecated: Use `appTip` instead."],
			[
				"a structural directive",
				'<p *appShow="true"></p>',
				"The directive `Show` is deprecated: Use `@if` instead."
			],
			[
				"a directive of a dependency",
				'<p *ngIf="count"></p>',
				"The directive `NgIf` is deprecated: 20.0 Use the `@if` block instead. Intent to remove in a future major release"
			],
			[
				"a signal input",
				'<app-card [width]="count" />',
				"The input `width` of `Card` is deprecated: Use `size` instead."
			],
			[
				"a decorated input",
				'<app-card [legacyWidth]="count" />',
				"The input `legacyWidth` of `Card` is deprecated: Use `width` instead."
			],
			[
				"an input set by an attribute",
				'<p appTip="a" tipText="b"></p>',
				"The input `tipText` of `Tip` is deprecated: Use `appTip` instead."
			],
			[
				"an output",
				'<app-card (dismissed)="save()" />',
				"The output `dismissed` of `Card` is deprecated: Use `closed` instead."
			],
			[
				"a decorated output",
				'<app-card (legacyClosed)="save()" />',
				"The output `legacyClosed` of `Card` is deprecated."
			],
			["a pipe", "{{ count | old }}", "The pipe `old` is deprecated: Use the `label` pipe instead."],
			[
				"a pipe whose `transform` is deprecated",
				"{{ count | legacyFormat }}",
				"The pipe `legacyFormat` is deprecated."
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports a member on its name", () => {
			expect.assertions(1);

			const code = componentSource("template: `<p>{{ account.login }}</p>`");
			const position = offsetPosition(code, code.indexOf("login }}"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 5 }]);
		});

		it("reports an input on the name of its binding", () => {
			expect.assertions(1);

			const code = componentSource('template: `<app-card [width]="count" />`');
			const position = offsetPosition(code, code.indexOf('width]="count"'));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 5 }]);
		});

		it("reports a component on its tag name", () => {
			expect.assertions(1);

			const code = componentSource("template: `<app-old-card />`");
			const position = offsetPosition(code, code.indexOf("app-old-card />"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 12 }]);
		});

		it("reports each use of a deprecated API", () => {
			expect.assertions(1);

			expect(lintInline("{{ legacy }} {{ legacy }}")).toHaveLength(2);
		});

		it("reports a deprecated member read by a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[title]": "legacy" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ message: "`legacy` is deprecated." }]);
		});

		it("leaves a use of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ legacy }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a deprecated API where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "\t<p>{{ account.login | old }}</p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{
					column: 16,
					endColumn: 21,
					endLine: 3,
					line: 3,
					message: expect.stringContaining("`login`") as string
				},
				{ column: 24, endColumn: 27, endLine: 3, line: 3, message: expect.stringContaining("`old`") as string }
			]);
		});

		it("accepts a template file that uses no deprecated API", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title }}</h1>", "panel.html")).toStrictEqual([]);
		});

		it("leaves a use that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				`<!-- eslint-disable-next-line ${ruleId} -->`,
				"<p>{{ heading }}</p>",
				"<p>{{ heading }}</p>"
			);

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once an API that is deprecated in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ heading }}", "shared.html")).toMatchObject([
					{ message: "`heading` is deprecated: Use `title` instead.", messageId: "deprecatedWithReason" }
				]);
			});

			it("names the components in which an API is deprecated, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ label }}", "shared.html")).toMatchObject([
					{
						message: "`label` is deprecated in `First`: Use `title` instead.",
						messageId: "deprecatedWithReasonInComponents"
					}
				]);
			});
		});
	});
});
