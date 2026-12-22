import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { restrictTemplatePlusOperandsRule } from "./restrict-template-plus-operands";
import { componentSource } from "./testing/component-source";
import { plusProject } from "./testing/fixture-dir";

const ruleId = "angular/restrict-template-plus-operands";

const ANY_MESSAGE =
	"This operand of `+` is typed `any`, so `+` adds numbers or concatenates strings as its value turns out. Give it a type, or cast it with `$any()` where the ambiguity is intended.";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(restrictTemplatePlusOperandsRule, code, `${plusProject}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(restrictTemplatePlusOperandsRule, code, `${plusProject}/${name}`);
}

describe("restrict-template-plus-operands meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(restrictTemplatePlusOperandsRule.defaultSeverity).toBe("error");
	});

	it("is a problem rule", () => {
		expect.assertions(1);

		expect(restrictTemplatePlusOperandsRule.meta?.type).toBe("problem");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(restrictTemplatePlusOperandsRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(restrictTemplatePlusOperandsRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("restrict-template-plus-operands", { timeout: 30_000 }, () => {
	describe("unambiguous operations", () => {
		it.each([
			["two numbers", "{{ price + tax }}"],
			["two strings around a space", "{{ title + ' ' + subtitle }}"],
			["a string and a number", "{{ 'Page ' + page() }}"],
			["a string and a boolean", "{{ 'Open: ' + open }}"],
			["two bigints", "{{ big + big }}"],
			["a string and an object with a toString", "{{ 'a' + label + created }}"],
			["a string and an array of strings", "{{ 'a' + tags }}"],
			["a value cast with $any", "{{ $any(payload) + 1 }}"],
			["an object and a number, which TypeScript rejects", "{{ owner + 1 }}"],
			["a nullable number and a number, which TypeScript rejects", "{{ maybeNumber + 1 }}"],
			["other operators", "{{ price - tax }} {{ price * tax }}"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("ambiguous operations", () => {
		it.each([
			[
				"an object",
				"{{ 'Order: ' + order() }}",
				"This `+` concatenates a string with a value of type `Order`, which gives `[object Object]`: read a property or format the value."
			],
			[
				"a value that may be undefined",
				"{{ 'Due ' + dueDate() }}",
				"This `+` concatenates a string with a value of type `string | undefined`, which gives `null` or `undefined`: give it a default with `??`."
			],
			[
				"a signal that is not called",
				"{{ 'Items: ' + count }}",
				"This `+` concatenates a string with a value of type `WritableSignal<number>`, which gives the source code of the function: call it."
			],
			[
				"a method that is not called",
				"{{ title + format }}",
				"This `+` concatenates a string with a value of type `() => string`, which gives the source code of the function: call it."
			],
			[
				"an object concatenated to a template literal",
				"{{ \\`a\\` + order() }}",
				"This `+` concatenates a string with a value of type `Order`, which gives `[object Object]`: read a property or format the value."
			],
			["an operand typed any", "{{ payload.count + 1 }}", ANY_MESSAGE],
			["an operand typed any, concatenated", "{{ 'Total: ' + payload }}", ANY_MESSAGE],
			[
				"an operand of an event handler",
				'<button (click)="title = title + order()"></button>',
				"This `+` concatenates a string with a value of type `Order`, which gives `[object Object]`: read a property or format the value."
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports the operand", () => {
			expect.assertions(1);

			const code = componentSource("template: `{{ 'Order: ' + order() }}`");
			const position = offsetPosition(code, code.indexOf("order()"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 7 }]);
		});

		it("reports each operand of a chain once", () => {
			expect.assertions(1);

			expect(lintInline("{{ 'a' + order() + dueDate() + title }}")).toMatchObject([
				{ messageId: "poorOperand" },
				{ messageId: "poorOperand" }
			]);
		});

		it("reports an operand of a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[title]": "title + order()" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ messageId: "poorOperand", ruleId }]);
		});

		it("leaves an operation of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ 'a' + order() }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports an operand where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "<p>{{ title + order }}</p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 15, endColumn: 20, endLine: 3, line: 3, messageId: "poorOperand" }
			]);
		});

		it("accepts a template file whose operations are unambiguous", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title + ' ' + title }}</h1>", "panel.html")).toStrictEqual([]);
		});

		it("leaves an operation that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				`<!-- eslint-disable-next-line ${ruleId} -->`,
				"{{ title + order }}",
				"{{ title + order }}"
			);

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("names the components in which an operand is ambiguous, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("<p>{{ 'Order: ' + value }}</p>", "shared.html")).toMatchObject([
					{
						message:
							"This `+` concatenates a string with a value of type `Order` in `First`, which gives `[object Object]`: read a property or format the value.",
						messageId: "poorOperandInComponents"
					}
				]);
			});
		});
	});
});
