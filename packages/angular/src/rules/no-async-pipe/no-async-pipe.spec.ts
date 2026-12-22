import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noAsyncPipeRule } from "./no-async-pipe";
import { fixtureDir } from "./testing/fixture-dir";
import { inlineComponent } from "./testing/inline-component";

const asyncPipe = {
	messageId: "asyncPipe",
	ruleId: "angular/no-async-pipe"
};

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noAsyncPipeRule, code, `${fixtureDir}/component.ts`);
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noAsyncPipeRule, code, `${fixtureDir}/${name}`);
}

describe("no-async-pipe meta", () => {
	it("warns by default", () => {
		expect.assertions(1);

		expect(noAsyncPipeRule.defaultSeverity).toBe("warn");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noAsyncPipeRule.meta?.docs?.recommended).toBe(false);
	});

	it("has no fix, which would move the subscription out of the template", () => {
		expect.assertions(2);

		expect(noAsyncPipeRule.meta?.fixable).toBeUndefined();
		expect(noAsyncPipeRule.meta?.hasSuggestions).toBeUndefined();
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-async-pipe", { timeout: 30_000 }, () => {
	describe("the AsyncPipe of @angular/common", () => {
		it.each([
			["an interpolation", "{{ totals$ | async }}"],
			["a promise", "{{ (order | async)?.total }}"],
			["a property binding", '<p [title]="totals$ | async"></p>'],
			["an @if condition", "@if (totals$ | async; as totals) { <p>{{ totals.length }}</p> }"],
			["an @for collection", "@for (total of totals$ | async; track total) {}"],
			["a @let value", "@let totals = totals$ | async; <p>{{ totals?.length }}</p>"],
			["a chain of pipes", "{{ title() | uppercase }} {{ totals$ | async | uppercase }}"]
		])("reports it in %s", (_name, template) => {
			expect.assertions(1);

			expect(lint(inlineComponent("AsyncPipe", template)).messages).toMatchObject([asyncPipe]);
		});

		it("reports the pipe that CommonModule exports", () => {
			expect.assertions(1);

			const code = inlineComponent(
				"CommonModule",
				'<p *ngIf="totals$ | async as totals">{{ totals.length }}</p>'
			);

			expect(lint(code).messages).toMatchObject([asyncPipe]);
		});

		it("recommends a signal", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("AsyncPipe", "{{ totals$ | async }}")).messages).toMatchObject([
				{
					message:
						"The `async` pipe subscribes from the template. Prefer a signal that the template reads directly, such as one `toSignal()` makes from an observable."
				}
			]);
		});

		it("reports the pipe on its name", () => {
			expect.assertions(1);

			const code = inlineComponent("AsyncPipe", "<p>{{ totals$ | async }}</p>");
			const position = offsetPosition(code, code.indexOf("async }}"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 5 }]);
		});

		it("reports each use of the pipe", () => {
			expect.assertions(1);

			const code = inlineComponent("AsyncPipe", "{{ totals$ | async }} {{ order | async }}");

			expect(lint(code).messages).toHaveLength(2);
		});

		it("does not fix the template", () => {
			expect.assertions(1);

			const code = inlineComponent("AsyncPipe", "{{ totals$ | async }}");

			expect(lint(code).output).toBe(code);
		});

		it("leaves a pipe of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(
				"/* eslint-disable angular/no-async-pipe */",
				inlineComponent("AsyncPipe", "{{ totals$ | async }}")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("pipes left alone", () => {
		it("does not report a pipe of the application named async", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("LocalAsyncPipe", "{{ totals$ | async }}")).messages).toStrictEqual([]);
		});

		it("does not report another pipe", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("AsyncPipe", "{{ title() | uppercase }}")).messages).toStrictEqual([]);
		});

		it("does not report a signal read", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("AsyncPipe", "{{ title() }}")).messages).toStrictEqual([]);
		});

		it("ignores a decorator other than @Component", () => {
			expect.assertions(1);

			const code = inlineComponent("AsyncPipe", "{{ totals$ | async }}").replace("@Component", "@Directive");

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports the pipe where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title | uppercase }}</h1>", "", "\t<p>{{ total$ | async }}</p>");

			expect(lintTemplate(code, "card.html")).toMatchObject([
				{ ...asyncPipe, column: 17, endColumn: 22, endLine: 3, line: 3 }
			]);
		});

		it("accepts a template file without the pipe", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title | uppercase }}</h1>", "card.html")).toStrictEqual([]);
		});

		it("leaves a pipe that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				"<!-- eslint-disable-next-line angular/no-async-pipe -->",
				"<p>{{ total$ | async }}</p>",
				"<p>{{ total$ | async }}</p>"
			);

			expect(lintTemplate(code, "card.html")).toMatchObject([{ line: 3 }]);
		});

		it("names the components in which async is the AsyncPipe of @angular/common, when it is not in each", () => {
			expect.assertions(1);

			expect(lintTemplate("{{ total$ | async }}", "shared.html")).toMatchObject([
				{
					message:
						"In `First`, `Second`, the `async` pipe subscribes from the template. Prefer a signal that the template reads directly, such as one `toSignal()` makes from an observable.",
					messageId: "asyncPipeInComponents"
				}
			]);
		});
	});
});
