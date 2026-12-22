import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noUnsafeTemplateArgumentRule } from "./no-unsafe-template-argument";
import { componentSource } from "./testing/component-source";
import { projectDir } from "./testing/fixture-dir";

const ruleId = "angular/no-unsafe-template-argument";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noUnsafeTemplateArgumentRule, code, `${projectDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noUnsafeTemplateArgumentRule, code, `${projectDir}/${name}`);
}

/** The message for an argument typed `any` given to a parameter typed `parameter`. */
function messageFor(parameter: string): string {
	return `An argument typed \`any\` is given to a parameter typed \`${parameter}\`, so the argument is unchecked. Give the argument a type.`;
}

describe("no-unsafe-template-argument meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateArgumentRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateArgumentRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateArgumentRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-unsafe-template-argument", { timeout: 30_000 }, () => {
	describe("accepted arguments", () => {
		it.each([
			["a typed argument", "{{ select(id) }}"],
			["an argument given to a parameter typed unknown", "{{ log(payload) }}"],
			["an argument given to a parameter typed any", "{{ anything(payload) }}"],
			["an argument of a callee typed any", "{{ legacy(payload) }}"],
			["an argument that is a spread", "{{ each(...payload) }}"],
			["any nested in the argument", "{{ select(rows().length) }}"],
			["a cast", "{{ select($any(payload)) }}"],
			["a member of a cast", "{{ select($any(payload).id) }}"],
			["a name the component does not declare", "{{ select(missing) }}"],
			["an argument given to the parameter of a pipe typed unknown", "{{ payload | json }}"],
			["an argument of an overloaded method that one overload accepts anything for", "{{ loose(payload) }}"],
			["a generic argument that gives its own type", "{{ generic(payload, id) }}"],
			["a typed value of a pipe", "{{ total() | currency }}"],
			["an output typed", '<app-picker (pickedNumber)="select($event)" />']
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("unsafe arguments", () => {
		it.each([
			["an argument of a method", "{{ select(payload.id) }}", "number"],
			["an argument of a safe call", "{{ maybe?.(payload.id) }}", "number"],
			["an argument of an event handler", '<button (click)="select(payload.id)">x</button>', "number"],
			["a value typed any itself", "{{ select(payload) }}", "number"],
			["an argument that is not the first", "{{ both(id, payload.label) }}", "string"],
			["an argument that a rest parameter receives", "{{ each(1, 2, payload) }}", "number"],
			["an argument of an overloaded method", "{{ over(payload) }}", "number"],
			["the value of a signal that is set", '<button (click)="name.set(payload.value)">x</button>', "string"],
			["an event typed any", '<app-picker (picked)="select($event)" />', "number"],
			["the value of a pipe", "{{ payload.total | money: label }}", "number"],
			["the argument of a pipe", "{{ id | money: payload.code }}", "string"],
			["the value of an overloaded pipe", "{{ payload.total | currency }}", "string | number"],
			["the argument of an overloaded pipe", "{{ id | currency: payload.code }}", "string | undefined"],
			[
				"an argument of the track expression of a @for",
				"@for (row of rows(); track select(payload)) {}",
				"number"
			]
		])("reports %s", (_name, template, parameter) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message: messageFor(parameter), ruleId }]);
		});

		it("reports each argument of a call", () => {
			expect.assertions(1);

			expect(lintInline("{{ both(payload.a, payload.b) }}")).toHaveLength(2);
		});

		it("reports an argument of a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[title]": "both(1, payload)" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ messageId: "unsafeArgument", ruleId }]);
		});

		it("reports the argument", () => {
			expect.assertions(1);

			const code = componentSource("template: `{{ select(payload.id) }}`");
			const position = offsetPosition(code, code.indexOf("payload.id"));

			expect(lint(code).messages).toMatchObject([
				{ ...position, endColumn: position.column + "payload.id".length, ruleId }
			]);
		});

		it("leaves an argument of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(
				`/* eslint-disable ${ruleId} */`,
				componentSource("template: `{{ select(payload.id) }}`")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports an argument where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "\t<p>{{ select(payload.id) }}</p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 15, endColumn: 25, endLine: 3, line: 3, messageId: "unsafeArgument" }
			]);
		});

		it("accepts a template file whose arguments are typed", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ select(1) }}</h1>", "panel.html")).toStrictEqual([]);
		});

		it("leaves an argument that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				`<!-- eslint-disable-next-line ${ruleId} -->`,
				"{{ select(payload.a) }}",
				"{{ select(payload.b) }}"
			);

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("accepts an argument that is typed in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ select(1) }}", "shared.html")).toStrictEqual([]);
			});

			it("names the components in which an argument is any, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ select(value) }}", "shared.html")).toMatchObject([
					{
						message:
							"An argument typed `any` in `First` is given to a parameter typed `number`, so the argument is unchecked there. Give the argument a type.",
						messageId: "unsafeArgumentInComponents"
					}
				]);
			});
		});
	});
});
