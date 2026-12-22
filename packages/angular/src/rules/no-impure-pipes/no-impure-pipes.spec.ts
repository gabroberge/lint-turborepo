import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noImpurePipesRule } from "./no-impure-pipes";
import { fixtureDir } from "./testing/fixture-dir";
import { inlineComponent } from "./testing/inline-component";

const impurePipe = {
	messageId: "impurePipe",
	ruleId: "angular/no-impure-pipes"
};

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noImpurePipesRule, code, `${fixtureDir}/component.ts`);
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noImpurePipesRule, code, `${fixtureDir}/${name}`);
}

/** A component file that applies a pipe of the application, declared with `metadata`, as `async`. */
function localAsyncComponent(metadata: string): string {
	return lines(
		'import { Component, Pipe } from "@angular/core";',
		`@Pipe(${metadata})`,
		"export class AsyncPipe {",
		"	transform(value: string): string {",
		"		return value;",
		"	}",
		"}",
		'@Component({ imports: [AsyncPipe], selector: "app-root", template: `{{ title | async }}` })',
		"export class AppComponent {",
		'	readonly title = "Orders";',
		"}"
	);
}

describe("no-impure-pipes meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noImpurePipesRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noImpurePipesRule.meta?.docs?.recommended).toBe(false);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-impure-pipes", { timeout: 30_000 }, () => {
	describe("pure pipes", () => {
		it.each([
			["a pipe of the application", "{{ title() | label }}"],
			["a pipe of the application declared pure", "{{ title() | explicit }}"],
			["a pipe of a dependency", "{{ title() | uppercase }}"],
			["a pipe of a dependency with arguments", "{{ created | date: 'short' }}"],
			["a chain of pure pipes", "{{ title() | label | uppercase }}"],
			["a template without a pipe", "{{ title() || 'Orders' }}"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lint(inlineComponent(template)).messages).toStrictEqual([]);
		});
	});

	describe("impure pipes", () => {
		it.each([
			["a pipe of the application", "{{ title() | poll }}", "poll"],
			["a pipe an NgModule of the application declares", "{{ title() | legacy }}", "legacy"],
			["the json pipe of a dependency", "{{ order | json }}", "json"],
			["the keyvalue pipe of a dependency", "@for (entry of order | keyvalue; track entry.key) {}", "keyvalue"],
			["the slice pipe of a dependency", "{{ title() | slice: 0 : 2 }}", "slice"],
			["a property binding", '<p [title]="title() | poll"></p>', "poll"],
			["an @if condition", "@if (title() | poll; as label) { <p>{{ label }}</p> }", "poll"],
			["a @let value", "@let label = title() | poll; <p>{{ label }}</p>", "poll"],
			["a structural directive", '<p *ngIf="title() | poll as label">{{ label }}</p>', "poll"],
			["a @for track expression", "@for (total of [1]; track total | poll) {}", "poll"],
			["an argument of a pure pipe", "{{ created | date: (title() | poll) }}", "poll"]
		])("reports %s", (_name, template, name) => {
			expect.assertions(1);

			expect(lint(inlineComponent(template)).messages).toMatchObject([
				{ ...impurePipe, message: expect.stringContaining(`\`${name}\``) as string }
			]);
		});

		it("explains what an impure pipe costs", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("{{ title() | poll }}")).messages).toMatchObject([
				{
					message:
						"The `poll` pipe is impure: Angular runs it again on every change detection, even when its input has not changed. Use a pure pipe, or derive the value with `computed()`."
				}
			]);
		});

		it("reports the pipe on its name", () => {
			expect.assertions(1);

			const code = inlineComponent("<p>{{ title() | poll }}</p>");
			const position = offsetPosition(code, code.indexOf("poll }}"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 4 }]);
		});

		it("reports only the impure pipes of a chain", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("{{ title() | poll | uppercase | legacy }}")).messages).toMatchObject([
				{ message: expect.stringContaining("`poll`") as string },
				{ message: expect.stringContaining("`legacy`") as string }
			]);
		});

		it("reports each use of an impure pipe", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("{{ title() | poll }} {{ created | poll }}")).messages).toHaveLength(2);
		});

		it("leaves a pipe of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines("/* eslint-disable angular/no-impure-pipes */", inlineComponent("{{ title() | poll }}"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("pipes left alone", () => {
		it("does not report a name Angular resolves to no pipe", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("{{ title() | missing }}")).messages).toStrictEqual([]);
		});

		it("does not judge a pipe by its name", () => {
			expect.assertions(1);

			expect(lint(localAsyncComponent("{ name: 'async' }")).messages).toStrictEqual([]);
		});

		it("ignores a decorator other than @Component", () => {
			expect.assertions(1);

			const code = inlineComponent("{{ title() | poll }}").replace("@Component", "@Directive");

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("the async pipe", () => {
		it.each([
			["an interpolation", "{{ totals$ | async }}"],
			["an @if condition", "@if (totals$ | async; as totals) { <p>{{ totals.length }}</p> }"],
			["a structural directive", '<p *ngIf="totals$ | async as totals">{{ totals.length }}</p>']
		])("leaves the AsyncPipe of @angular/common in %s", (_name, template) => {
			expect.assertions(1);

			expect(lint(inlineComponent(template)).messages).toStrictEqual([]);
		});

		it("still reports the impure pipes applied with it", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("{{ totals$ | async | json }}")).messages).toMatchObject([
				{ ...impurePipe, message: expect.stringContaining("`json`") as string }
			]);
		});

		it("reports an impure pipe of the application named async", () => {
			expect.assertions(1);

			expect(lint(localAsyncComponent("{ name: 'async', pure: false }")).messages).toMatchObject([
				{ ...impurePipe, message: expect.stringContaining("`async`") as string }
			]);
		});

		it("leaves the AsyncPipe of @angular/common in a template file", () => {
			expect.assertions(1);

			expect(lintTemplate("<p>{{ total$ | async }}</p>", "card.html")).toStrictEqual([]);
		});

		it("names the components in which async is an impure pipe of the application", () => {
			expect.assertions(1);

			expect(lintTemplate("{{ total$ | async }}", "shared.html")).toMatchObject([
				{ message: expect.stringContaining("is impure in `Second`") as string }
			]);
		});
	});

	describe("template files", () => {
		it("reports an impure pipe where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title | uppercase }}</h1>", "", "\t<p>{{ total$ | json }}</p>");

			expect(lintTemplate(code, "card.html")).toMatchObject([
				{ ...impurePipe, column: 17, endColumn: 21, endLine: 3, line: 3 }
			]);
		});

		it("accepts a template file that only applies pure pipes", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title | uppercase }}</h1>", "card.html")).toStrictEqual([]);
		});

		it("leaves a pipe that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				"<!-- eslint-disable-next-line angular/no-impure-pipes -->",
				"<p>{{ total$ | json }}</p>",
				"<p>{{ total$ | json }}</p>"
			);

			expect(lintTemplate(code, "card.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once a pipe that is impure in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ title | poll }}", "shared.html")).toMatchObject([impurePipe]);
			});

			it("names the components in which a pipe is impure, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ title | label }}", "shared.html")).toMatchObject([
					{
						message:
							"The `label` pipe is impure in `Second`: Angular runs it again on every change detection, even when its input has not changed. Use a pure pipe, or derive the value with `computed()`.",
						messageId: "impurePipeInComponents"
					}
				]);
			});
		});
	});
});
