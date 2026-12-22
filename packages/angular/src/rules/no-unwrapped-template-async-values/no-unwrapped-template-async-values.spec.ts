import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noUnwrappedTemplateAsyncValuesRule } from "./no-unwrapped-template-async-values";
import { componentSource } from "./testing/component-source";
import { asyncValuesFixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/no-unwrapped-template-async-values";
const observableRemedy = "Unwrap it before the template reads it, for example with a signal made by `toSignal()`.";
const promiseRemedy = "Resolve it in the component before the template reads it, for example into a signal.";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noUnwrappedTemplateAsyncValuesRule, code, `${asyncValuesFixtureDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noUnwrappedTemplateAsyncValuesRule, code, `${asyncValuesFixtureDir}/${name}`);
}

describe("no-unwrapped-template-async-values meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noUnwrappedTemplateAsyncValuesRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noUnwrappedTemplateAsyncValuesRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(noUnwrappedTemplateAsyncValuesRule.meta?.schema).toStrictEqual([]);
	});

	it("is a problem rule without a fix", () => {
		expect.assertions(2);

		expect(noUnwrappedTemplateAsyncValuesRule.meta?.type).toBe("problem");
		expect(noUnwrappedTemplateAsyncValuesRule.meta?.fixable).toBeUndefined();
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-unwrapped-template-async-values", { timeout: 60_000 }, () => {
	describe("values that are unwrapped or not meant", () => {
		it.each([
			["a stream unwrapped by the async pipe", "{{ title$ | async }}"],
			["a stream that another pipe takes", "{{ title$ | async | uppercase }}"],
			["a stream bound to an input typed as an observable", '<app-card [source]="orders$" />'],
			["a stream passed to a call", '<button (click)="track(orders$)"></button>'],
			["a stream named by @let", "@let stream = orders$; {{ stream | async }}"],
			["a stream passed as the argument of a method", "{{ track(orders$) }}"],
			["a nullable stream tested for presence", "@if (maybeOrders$) { <p></p> }"],
			["a nullable stream negated", "@if (!maybeOrders$) { <p></p> }"],
			["a nullable stream in a ternary test", "{{ maybeOrders$ ? title : count }}"],
			["a stream compared for identity", "@if (title$ === busy$) { <p></p> }"],
			["a union with a value that is no stream", "{{ mixed }}"],
			["a union of a stream and a promise", "{{ either }}"],
			["a value Angular types as any", "{{ anything }}"],
			["an unknown value", "{{ mystery }}"],
			[
				"a plain value",
				'<p [title]="title" [class.busy]="count" [disabled]="orders.length > 0">{{ count + 1 }}</p>'
			],
			["the collection of a loop", "@for (order of orders; track order.id) { <p></p> }"],
			["a stream a signal read gives that is unwrapped", "{{ request() | async }}"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("interpolations", () => {
		it.each([
			[
				"an observable",
				"<h2>{{ title$ }}</h2>",
				`\`Observable<string>\` is an observable, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${observableRemedy}`
			],
			[
				"a promise",
				"{{ saving }}",
				`\`Promise<boolean>\` is a promise, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${promiseRemedy}`
			],
			[
				"a subject",
				"{{ subject }}",
				`\`Subject<number>\` is an observable, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${observableRemedy}`
			],
			[
				"a promise-like",
				"{{ thenable }}",
				`\`PromiseLike<string>\` is a promise, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${promiseRemedy}`
			],
			[
				"a promise that a signal read gives",
				"{{ request() }}",
				`\`Promise<number>\` is a promise, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${promiseRemedy}`
			],
			[
				"a nullable stream",
				"{{ maybeOrders$ }}",
				`\`Observable<Order[]> | undefined\` is an observable, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${observableRemedy}`
			],
			[
				"a constrained type parameter",
				"{{ generic }}",
				`\`T\` is an observable, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${observableRemedy}`
			],
			[
				"a stream in an attribute interpolation",
				'<p title="Title: {{ title$ }}"></p>',
				`\`Observable<string>\` is an observable, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${observableRemedy}`
			],
			[
				"a stream in parentheses",
				"{{ (title$) }}",
				`\`Observable<string>\` is an observable, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${observableRemedy}`
			],
			[
				"a stream a ternary may give",
				"{{ count ? title$ : busy$ }}",
				`\`Observable<string> | Observable<boolean>\` is an observable, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${observableRemedy}`
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports the substitution of a template literal", () => {
			expect.assertions(1);

			const code = componentSource('template: "{{ `Title: ${title$}` }}"');
			const position = offsetPosition(code, code.indexOf("title$}"));

			expect(lint(code).messages).toMatchObject([
				{ ...position, endColumn: position.column + 6, messageId: "interpolation" }
			]);
		});

		it("reports the expression that is interpolated", () => {
			expect.assertions(1);

			const code = componentSource("template: `<h2>{{ title$ }}</h2>`");
			const position = offsetPosition(code, code.indexOf("title$ }}"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 6 }]);
		});
	});

	describe("conditions", () => {
		it.each([
			["the expression of an @if", "@if (orders$) { <p></p> }"],
			["the expression of an @else if", "@if (count) { <p></p> } @else if (orders$) { <p></p> }"],
			["the when trigger of a @defer", "@defer (when saving) { <p></p> }"],
			["the test of a ternary", "{{ busy$ ? title : count }}"],
			["the operand of a negation", "@if (!saving) { <p></p> }"],
			["the left operand of &&", "{{ title$ && count }}"],
			["the left operand of ||", "{{ title$ || count }}"],
			["a stream a signal read gives", "@if (request()) { <p></p> }"]
		])("reports %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ messageId: "condition", ruleId }]);
		});

		it("says the condition is always true", () => {
			expect.assertions(1);

			expect(lintInline("@if (orders$) { <p></p> }")).toMatchObject([
				{
					message: `\`Observable<Order[]>\` is an observable, so the condition is always true, whatever it will give. ${observableRemedy}`
				}
			]);
		});
	});

	describe("bindings of an element", () => {
		it.each([
			["a property", '<button [disabled]="busy$"></button>'],
			["a class", '<button [class.busy]="busy$"></button>'],
			["an attribute", '<button [attr.title]="title$"></button>'],
			["a style", '<button [style.width]="title$"></button>']
		])("reports %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ messageId: "binding", ruleId }]);
		});

		it("says what the element gets", () => {
			expect.assertions(1);

			expect(lintInline('<button [disabled]="busy$"></button>')).toMatchObject([
				{
					message: `\`Observable<boolean>\` is an observable, so the binding gives the element the object itself, not its value. ${observableRemedy}`
				}
			]);
		});

		it("reports the bound expression", () => {
			expect.assertions(1);

			const code = componentSource('template: `<button [disabled]="busy$"></button>`');
			const position = offsetPosition(code, code.indexOf("busy$"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 5 }]);
		});

		it("reports a binding of a host", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[class.busy]": "busy$" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ messageId: "binding", ruleId }]);
		});

		it("does not report a binding Angular resolves to the input of a component", () => {
			expect.assertions(1);

			expect(lintInline('<app-card [count]="count" [source]="orders$" />')).toStrictEqual([]);
		});
	});

	describe("operands", () => {
		it.each([
			["the left operand of +", "{{ saving + 1 }}"],
			["the right operand of +", "{{ 1 + saving }}"],
			["the operand of -", "{{ count - busy$ }}"],
			["the operand of a comparison", "@if (count < busy$) { <p></p> }"]
		])("reports %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ messageId: "operand", ruleId }]);
		});

		it("says what the operator works on", () => {
			expect.assertions(1);

			expect(lintInline("{{ count - busy$ }}")).toMatchObject([
				{
					message: `\`Observable<boolean>\` is an observable, so the operator works on the object itself, not its value. ${observableRemedy}`
				}
			]);
		});
	});

	describe("reports", () => {
		it("reports each stream of a template", () => {
			expect.assertions(1);

			expect(lintInline('<h2>{{ title$ }}</h2> @if (orders$) { <p [class.busy]="saving"></p> }')).toMatchObject([
				{ messageId: "interpolation" },
				{ messageId: "condition" },
				{ messageId: "binding" }
			]);
		});

		it("leaves a stream of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ title$ }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a stream where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "\t@if (busy$) {", "\t}");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 7, endColumn: 12, endLine: 3, line: 3, messageId: "condition" }
			]);
		});

		it("accepts a template file that unwraps its streams", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title$ | async }}</h1>", "panel.html")).toStrictEqual([]);
		});

		it("leaves a stream that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(`<!-- eslint-disable-next-line ${ruleId} -->`, "{{ title$ }}", "{{ title$ }}");

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("names the components in which the value is a stream, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ result }}", "shared.html")).toMatchObject([
					{
						message: `\`Observable<string>\` is an observable in \`First\`, so the interpolation renders the object itself, such as \`[object Object]\`, not its value. ${observableRemedy}`,
						messageId: "interpolationInComponents"
					}
				]);
			});
		});
	});
});
