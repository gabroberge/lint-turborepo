import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { restrictTemplateInterpolationRule } from "./restrict-template-interpolation";
import { componentSource } from "./testing/component-source";
import { interpolationProject } from "./testing/fixture-dir";

const ruleId = "angular/restrict-template-interpolation";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(restrictTemplateInterpolationRule, code, `${interpolationProject}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(restrictTemplateInterpolationRule, code, `${interpolationProject}/${name}`);
}

describe("restrict-template-interpolation meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(restrictTemplateInterpolationRule.defaultSeverity).toBe("error");
	});

	it("is a problem rule", () => {
		expect.assertions(1);

		expect(restrictTemplateInterpolationRule.meta?.type).toBe("problem");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(restrictTemplateInterpolationRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(restrictTemplateInterpolationRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("restrict-template-interpolation", { timeout: 30_000 }, () => {
	describe("values that stringify well", () => {
		it.each([
			["a string", "{{ title }}"],
			["a number, a boolean and a called signal", "{{ total }} {{ open }} {{ count() }}"],
			["a nullable string", "{{ maybeTitle }}"],
			["a property of an object", "{{ owner.city }}"],
			["a nullable property", "{{ maybeOwner?.city }}"],
			["an object with a toString", "{{ label }}"],
			["a Date", "{{ created }}"],
			["an array of strings", "{{ tags }}"],
			["the text a pipe gives", "{{ owner | json }}"],
			["a signal that is not called, which NG8109 reports", "{{ count }}"],
			["a value Angular types as any", "{{ anything }} {{ $any(owner) }}"],
			["a binding that is no interpolation", '<p [attr.label]="owner" [textContent]="owner"></p>'],
			["strings in a template literal", "{{ \\`a \\${title} \\${total}\\` }}"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("values that do not", () => {
		it.each([
			[
				"an object",
				"{{ owner }}",
				"This interpolation converts a value of type `Address` to `[object Object]`: read a property or format the value."
			],
			[
				"an object of a signal",
				"<h2>{{ address() }}</h2>",
				"This interpolation converts a value of type `Address` to `[object Object]`: read a property or format the value."
			],
			[
				"an object in an attribute interpolation",
				'<p title="{{ address() }}"></p>',
				"This interpolation converts a value of type `Address` to `[object Object]`: read a property or format the value."
			],
			[
				"a method that is not called",
				"{{ format }}",
				"This interpolation converts a value of type `() => string` to the source code of the function: call it."
			],
			[
				"an array of objects",
				"{{ owners }}",
				"This interpolation converts a value of type `Address[]` to `[object Object]`: read a property or format the value."
			],
			[
				"an observable",
				"{{ orders$ }}",
				"This interpolation converts a value of type `Observable<Address[]>` to `[object Object]`: read a property or format the value."
			],
			[
				"a promise",
				"{{ pending }}",
				"This interpolation converts a value of type `Promise<number>` to `[object Object]`: read a property or format the value."
			],
			[
				"the value of an async pipe",
				"{{ orders$ | async }}",
				"This interpolation converts a value of type `Address[] | null` to `[object Object]`: read a property or format the value."
			],
			[
				"an object of a template literal",
				"{{ \\`Shipped to \\${address()}\\` }}",
				"This template literal converts a value of type `Address` to `[object Object]`: read a property or format the value."
			],
			[
				"a possibly undefined value of a template literal",
				"{{ \\`Due \\${dueDate()}\\` }}",
				"This template literal converts a value of type `string | undefined` to `null` or `undefined`: give it a default with `??`."
			],
			[
				"an object that may be undefined",
				"{{ \\`Due \\${maybeOwner}\\` }}",
				"This template literal converts a value of type `Address | undefined` to `[object Object]` and `null` or `undefined`: read a property or format the value or give it a default with `??`."
			],
			[
				"a template literal of a property binding",
				'<p [title]="\\`x \\${owner}\\`"></p>',
				"This template literal converts a value of type `Address` to `[object Object]`: read a property or format the value."
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports the expression, pipes included", () => {
			expect.assertions(1);

			const code = componentSource("template: `<p>{{ orders$ | async }}</p>`");
			const position = offsetPosition(code, code.indexOf("orders$"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 15 }]);
		});

		it("reports each value of an interpolation", () => {
			expect.assertions(1);

			expect(lintInline("{{ owner }} {{ format }}")).toMatchObject([
				{ messageId: "poorText" },
				{ messageId: "poorText" }
			]);
		});

		it("reports a value of a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[title]": "\\`x \\${owner}\\`" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ messageId: "poorText", ruleId }]);
		});

		it("leaves a value of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ owner }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a value where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "<p>{{ address }}</p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 7, endColumn: 14, endLine: 3, line: 3, messageId: "poorText" }
			]);
		});

		it("accepts a template file whose values stringify well", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title }}</h1>", "panel.html")).toStrictEqual([]);
		});

		it("leaves a value that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(`<!-- eslint-disable-next-line ${ruleId} -->`, "{{ address }}", "{{ address }}");

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("names the components in which a value is poor, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("<p>{{ value }}</p>", "shared.html")).toMatchObject([
					{
						message:
							"This interpolation converts a value of type `Address` to `[object Object]` in `First`: read a property or format the value.",
						messageId: "poorTextInComponents"
					}
				]);
			});
		});
	});
});
