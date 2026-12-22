import { offsetPosition } from "@gabroberge/oxlint-estree";
import { lines, lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { noTemplateMethodCallsRule } from "./no-template-method-calls";
import { componentSource } from "./testing/component-source";
import { inlineComponent } from "./testing/inline-component";
import { lint } from "./testing/lint";
import { lintTemplate } from "./testing/lint-template";
import { templateFileDir } from "./testing/template-file-dir";

const methodCall = {
	messageId: "methodCall",
	ruleId: "angular/no-template-method-calls"
};

describe("no-template-method-calls meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noTemplateMethodCallsRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noTemplateMethodCallsRule.meta?.docs?.recommended).toBe(false);
	});
});

// The first typed lint builds the fixture's TypeScript program, which takes over 5 seconds on CI.
describe("no-template-method-calls", { timeout: 30_000 }, () => {
	describe("signal reads", () => {
		it.each([
			["an interpolated signal", "{{ title() }}"],
			["a property binding", '<button [disabled]="saving()">Save</button>'],
			["an @if condition", "@if (user()) { <p>Signed in</p> }"],
			["an @for collection", "@for (item of items(); track item.id) { <p>{{ item.id }}</p> }"],
			["an input()", "{{ label() }}"],
			["an input.required()", "{{ code() }}"],
			["a model()", "{{ quantity() }}"],
			["a computed()", "{{ total() }}"],
			["a linkedSignal()", "{{ selected() }}"],
			["a toSignal()", "{{ ticks() }}"],
			["a resource value", "{{ orders.value() }}"],
			["a signal returned by a signal", "{{ user().name() }}"],
			["a signal behind an optional read", "{{ maybeUser()?.name() }}"],
			["a signal of a store member", "{{ store.items().length }}"],
			["a signal read through this", "{{ this.title() }}"],
			["a signal in an interpolated attribute", '<p title="{{ title() }}"></p>'],
			["a signal in a @let", "@let heading = title(); <h1>{{ heading }}</h1>"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lint(inlineComponent(template)).messages).toStrictEqual([]);
		});
	});

	describe("method calls", () => {
		it.each([
			["an interpolated method call", "{{ formatTotal(order) }}", "formatTotal"],
			["an @if condition", "@if (isValid()) { <p>Valid</p> }", "isValid"],
			[
				"a class binding",
				'@for (item of items(); track item.id) { <p [class.active]="isActive(item)"></p> }',
				"isActive"
			],
			["a method read through this", "{{ this.isValid() }}", "this.isValid"],
			["a method of a store member", "{{ store.count() }}", "store.count"],
			["a method of a signal's value", "{{ user().greet() }}", "user().greet"],
			["a resource method", "@if (orders.hasValue()) { <p>Loaded</p> }", "orders.hasValue"],
			["a protected method", "@if (isHidden()) { <p>Hidden</p> }", "isHidden"],
			["a function property", "{{ pick(1) }}", "pick"],
			["an optional call", "{{ pick?.(1) }}", "pick"],
			["an interpolated attribute", '<p title="{{ isValid() }}"></p>', "isValid"],
			["a @switch expression", "@switch (isValid()) { @case (true) { <p>Valid</p> } }", "isValid"],
			["a @defer trigger", "@defer (when isValid()) { <p>Loaded</p> }", "isValid"],
			["a structural directive", '<p *ngIf="isValid()">Valid</p>', "isValid"],
			["a @let value", "@let valid = isValid(); <p>{{ valid }}</p>", "isValid"],
			[
				"a @let value that passes another @let",
				"@let current = order; @let text = formatTotal(current); <p>{{ text }}</p>",
				"formatTotal"
			],
			[
				"a @let value that passes a @for variable",
				"@for (item of items(); track item.id) { @let active = isActive(item); <p>{{ active }}</p> }",
				"isActive"
			],
			[
				"a @let value nested in a block",
				"@if (user()) { @let valid = isValid(); <p>{{ valid }}</p> }",
				"isValid"
			],
			["a @let value calling a member's method", "@let count = store.count(); <p>{{ count }}</p>", "store.count"],
			[
				"a @let value calling a signal value's method",
				"@let greeting = user().greet(); <p>{{ greeting }}</p>",
				"user().greet"
			],
			["a call inside a signal read's argument", "{{ title(formatTotal(order)) }}", "formatTotal"],
			["a method that returns a Signal Forms field state", "{{ emailState().value() }}", "emailState"],
			[
				"a method of a @for variable",
				"@for (item of items(); track item.id) { <p>{{ item.label() }}</p> }",
				"item.label"
			],
			[
				"a method of a @for variable over a @let",
				"@let list = items(); @for (item of list; track item.id) { <p>{{ item.label() }}</p> }",
				"item.label"
			],
			[
				"a @for track expression",
				"@for (item of items(); track isActive(item)) { <p>{{ item.id }}</p> }",
				"isActive"
			],
			[
				"a method in a @for track expression",
				"@for (item of items(); track item.label()) { <p></p> }",
				"item.label"
			],
			["a method of a @let variable", "@let current = user(); <p>{{ current.greet() }}</p>", "current.greet"],
			["a method of an @if alias", "@if (user(); as current) { <p>{{ current.greet() }}</p> }", "current.greet"],
			["a method behind an index", "{{ items()[0].label() }}", "items()[0].label"],
			[
				"a method of a @let holding an index",
				"@let first = items()[0]; <p>{{ first.label() }}</p>",
				"first.label"
			],
			[
				"a method of a native element reference",
				"<input #box /><p>{{ box.checkValidity() }}</p>",
				"box.checkValidity"
			]
		])("reports %s", (_name, template, callee) => {
			expect.assertions(1);

			expect(lint(inlineComponent(template)).messages).toMatchObject([
				{ ...methodCall, message: expect.stringContaining(`\`${callee}\``) as string }
			]);
		});

		it("reports the call at its position in the inline template", () => {
			expect.assertions(1);

			const code = inlineComponent("<p>{{ formatTotal(order) }}</p>");
			const callStart = code.indexOf("formatTotal(order)");
			const line = code.slice(0, callStart).split("\n").length;
			const column = callStart - code.lastIndexOf("\n", callStart - 1);

			expect(lint(code).messages).toMatchObject([
				{ column, endColumn: column + "formatTotal(order)".length, endLine: line, line }
			]);
		});

		it("reports the call at its position when escapes shift the template's offsets", () => {
			expect.assertions(1);

			const code = componentSource(String.raw`template: "<p>\u0041</p>{{ isValid() }}"`);

			expect(lint(code).messages).toMatchObject([
				{ ...methodCall, ...offsetPosition(code, code.indexOf("isValid()")) }
			]);
		});

		it("reports a call Angular recovers from a template that does not parse", () => {
			expect.assertions(1);

			expect(lint(inlineComponent("<p>{{ isValid( }}</p>")).messages).toMatchObject([
				{ ...methodCall, message: expect.stringContaining("`isValid`") as string }
			]);
		});

		it("reports a call of a component whose decorator has an error, as while it is edited", () => {
			expect.assertions(1);

			const code = inlineComponent("{{ isValid() }} {{ title() }}").replace(
				"imports: [NgIf]",
				"imports: [NgIf, Missing]"
			);

			expect(lint(code).messages).toMatchObject([{ message: expect.stringContaining("`isValid`") as string }]);
		});

		it("leaves a call of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = inlineComponent("{{ isValid() }}").replace(
				"@Component(",
				"// eslint-disable-next-line angular/no-template-method-calls\n@Component("
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("reports the calls of each component of the file", () => {
			expect.assertions(1);

			const code = lines(
				inlineComponent("{{ isValid() }}"),
				'@Component({ selector: "app-other", template: `{{ format() }}` })',
				"export class OtherComponent {",
				"	format(): string {",
				'		return "";',
				"	}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([
				{ message: expect.stringContaining("`isValid`") as string },
				{ message: expect.stringContaining("`format`") as string }
			]);
		});
	});

	describe("calls left alone", () => {
		it.each([
			["an event binding", '<button (click)="save()">Save</button>'],
			["$any()", "{{ $any(order).total }}"],
			["a call on the result of $any()", "{{ $any(order).format() }}"],
			["a @let variable", "@let read = title; <p>{{ read() }}</p>"],
			[
				"a @let variable called in another @let value",
				"@let read = title; @let heading = read(); <p>{{ heading }}</p>"
			],
			["a signal of a @let variable", "@let current = user(); <p>{{ current.name() }}</p>"],
			["a signal of an @if alias", "@if (maybeUser(); as current) { <p>{{ current.name() }}</p> }"],
			["a let- template variable", "<ng-template let-row><p>{{ row() }}</p></ng-template>"],
			["a reference to a custom element", "<app-card #card /><p>{{ card.refresh() }}</p>"],
			["a reference exported by a directive", '<form #f="ngForm"><p>{{ f.reset() }}</p></form>'],
			["a @let read before its declaration", "<p>{{ later() }}</p> @let later = title;"],
			["@let declarations that read each other", "@let a = b; @let b = a; <p>{{ a() }}</p>"],
			["a @let variable that shadows a method", "@let isValid = title; <p>{{ isValid() }}</p>"],
			// Angular resolves the name to the @let itself and rejects the template: it is used before it is defined.
			["a @let value that reads its own name", "@let isValid = isValid(); <p>{{ isValid }}</p>"],
			[
				"a @for variable that shadows a member",
				"@for (store of items(); track store.id) { <p>{{ store.count() }}</p> }"
			],
			["a template reference that shadows a member", "<input #store /><p>{{ store.count() }}</p>"],
			["an unknown name", "{{ missing() }}"],
			["a signal in a @for track expression", "@for (item of items(); track title()) { <p></p> }"],
			["a Signal Forms field state", "{{ accountForm().value() }}"],
			["a nested Signal Forms field state", "@if (accountForm.email().invalid()) { <p>Invalid</p> }"],
			["a readonly Signal Forms field state", "{{ readonlyEmail().value() }}"]
		])("does not report %s", (_name, template) => {
			expect.assertions(1);

			expect(lint(inlineComponent(template)).messages).toStrictEqual([]);
		});

		it("ignores a decorator other than @Component", () => {
			expect.assertions(1);

			const code = componentSource("template: `{{ isValid() }}`").replace("@Component", "@Directive");

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("leaves a template file to the template file's own lint", () => {
			expect.assertions(1);

			expect(lint(componentSource('templateUrl: "./sibling.html"')).messages).toStrictEqual([]);
		});

		it("ignores a template file that does not exist", () => {
			expect.assertions(1);

			expect(lint(componentSource('templateUrl: "./missing.html"')).messages).toStrictEqual([]);
		});
	});

	describe("host bindings", () => {
		it.each([
			["a class binding", '"[class.active]": "isValid()"', "isValid"],
			["an attribute binding", '"[attr.title]": "formatTotal(order)"', "formatTotal"],
			["a method of a signal's value", '"[title]": "user().greet()"', "user().greet"]
		])("reports a method call in %s", (_name, binding, callee) => {
			expect.assertions(1);

			expect(lint(componentSource(`host: { ${binding} }, template: ""`)).messages).toMatchObject([
				{ ...methodCall, message: expect.stringContaining(`\`${callee}\``) as string }
			]);
		});

		it("reports the call at its position in the binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[class.active]": "isValid()" }, template: ""');
			const position = offsetPosition(code, code.indexOf("isValid()"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 9 }]);
		});

		it.each([
			["a signal read", '"[class.saving]": "saving()"'],
			["an event binding", '"(click)": "save()"'],
			["a static attribute", '"role": "button"']
		])("does not report %s", (_name, binding) => {
			expect.assertions(1);

			expect(lint(componentSource(`host: { ${binding} }, template: ""`)).messages).toStrictEqual([]);
		});

		it("reports a member the component inherits", () => {
			expect.assertions(1);

			const panel = `${templateFileDir}/panel.ts`;
			const config = [
				singleRuleConfig("angular", "no-template-method-calls", noTemplateMethodCallsRule, "error")
			];

			expect(lintAndFix(readFileSync(panel, "utf8"), config, panel).messages).toMatchObject([
				{ ...methodCall, message: expect.stringContaining("`isActive`") as string }
			]);
		});
	});

	describe("template files", () => {
		const card = `${templateFileDir}/card.html`;

		it("leaves a call that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				"<!-- eslint-disable-next-line angular/no-template-method-calls -->",
				"<p>{{ format(title()) }}</p>",
				"<p>{{ format(title()) }}</p>"
			);

			expect(lintTemplate(code, card)).toMatchObject([{ line: 3 }]);
		});

		it("reports a method call where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title() }}</h1>", "", "\t<p>{{ format(title()) }}</p>");

			expect(lintTemplate(code, card)).toMatchObject([
				{
					column: 8,
					endColumn: 23,
					endLine: 3,
					line: 3,
					message:
						"`format` is called in the template. Read a signal, a computed signal or a pure pipe instead of calling a method.",
					messageId: "methodCall"
				}
			]);
		});

		it("accepts a template file that only reads signals", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title() }}</h1>", card)).toStrictEqual([]);
		});

		it("reports a template file in another directory than its component", () => {
			expect.assertions(1);

			expect(lintTemplate("<p>{{ format('') }}</p>", `${templateFileDir}/views/remote.html`)).toMatchObject([
				{ messageId: "methodCall" }
			]);
		});

		it("reports nothing in a template file no component names", () => {
			expect.assertions(1);

			expect(lintTemplate("<p>{{ format() }}</p>", `${templateFileDir}/orphan.html`)).toStrictEqual([]);
		});

		describe("shared by several components", () => {
			const shared = `${templateFileDir}/shared.html`;

			it("reports once a call that is a method in every component", () => {
				expect.assertions(1);

				expect(lintTemplate("<p>{{ format() }}</p>", shared)).toMatchObject([{ messageId: "methodCall" }]);
			});

			it("names the components in which a call is a method, when it is a signal read in another", () => {
				expect.assertions(1);

				expect(lintTemplate("<p>{{ title() }}</p>", shared)).toMatchObject([
					{
						message:
							"`title` is called in the template, and is a method in `Second`. Read a signal, a computed signal or a pure pipe instead of calling a method.",
						messageId: "methodCallInComponents"
					}
				]);
			});

			it("accepts a call that is a signal read in every component", () => {
				expect.assertions(1);

				expect(lintTemplate("<p>{{ label() }}</p>", shared)).toStrictEqual([]);
			});
		});
	});
});
