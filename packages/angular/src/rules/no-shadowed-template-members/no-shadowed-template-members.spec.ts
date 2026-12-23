import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noShadowedTemplateMembersRule } from "./no-shadowed-template-members";
import { componentSource } from "./testing/component-source";
import { shadowFixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/no-shadowed-template-members";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noShadowedTemplateMembersRule, code, `${shadowFixtureDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noShadowedTemplateMembersRule, code, `${shadowFixtureDir}/${name}`);
}

/** The message of a declaration of `kind` that hides the member `name`. */
function memberMessage(kind: string, name: string): string {
	return `The ${kind} \`${name}\` hides the member \`${name}\` of the component: every read of \`${name}\` in its scope gets this declaration, not the member. Rename it.`;
}

/** The message of a declaration of `kind` that hides what `hides` declares in an enclosing scope. */
function variableMessage(kind: string, name: string, hides: string): string {
	return `The ${kind} \`${name}\` hides the ${hides} \`${name}\` of an enclosing scope: every read of \`${name}\` in its scope gets this declaration, not the outer one. Rename it.`;
}

describe("no-shadowed-template-members meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noShadowedTemplateMembersRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noShadowedTemplateMembersRule.meta?.docs?.recommended).toBe(false);
	});

	it("has no option", () => {
		expect.assertions(1);

		expect(noShadowedTemplateMembersRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-shadowed-template-members", { timeout: 30_000 }, () => {
	describe("names that hide nothing", () => {
		it.each([
			["a name that is no member", "<input #titleInput /> {{ titleInput.value }}"],
			[
				"distinct names in nested blocks",
				"@for (order of items; track order.id) { @for (child of order.children; track child.id) {} }"
			],
			["the same name in sibling blocks", "@if (user(); as person) {} @if (user(); as person) {}"],
			["the same name in sibling loops", "@for (a of items; track a.id) {} @for (a of items; track a.id) {}"],
			["the implicit variables of a loop", "@for (order of items; track order.id) { {{ $index }} {{ $count }} }"],
			["an alias that is a call of its member", "@if (user(); as user) { {{ user.name }} }"],
			["an alias that is a read of its member", "@if (user; as user) { {{ user.name }} }"],
			["a `@let` that is a call of its member", "@let user = user(); {{ user.name }}"],
			["an `*ngIf` alias that is a read of its member", '<p *ngIf="user as user">{{ user }}</p>'],
			["a template without declarations", "{{ title() }} {{ name }}"],
			["an arrow function that names nothing else", "{{ items.map((entry) => entry.id) }}"],
			[
				"a reference declared in a sibling scope",
				"@if (title()) { <input #field /> } @if (title()) { <input #field /> }"
			]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("names that hide a member of the component", () => {
		it.each([
			["a `@let`", "@let name = 1; {{ name }}", "`@let` declaration", "name"],
			["the item of a `@for`", "@for (item of items; track item.id) {}", "`@for` item", "item"],
			["an alias of a `@for`", "@for (o of items; let status = $index; track o.id) {}", "`@for` alias", "status"],
			["the alias of an `@if`", "@if (title(); as name) { {{ name }} }", "`@if` alias", "name"],
			["the alias of an `@else if`", "@if (title()) {} @else if (user(); as name) {}", "`@if` alias", "name"],
			["the alias of an `*ngIf`", '<p *ngIf="user$ | async as name">{{ name }}</p>', "template variable", "name"],
			[
				"a variable of an `<ng-template>`",
				"<ng-template let-kind>{{ kind }}</ng-template>",
				"template variable",
				"kind"
			],
			[
				"a variable of a structural directive",
				'<p *ngFor="let name of items">{{ name }}</p>',
				"template variable",
				"name"
			],
			["a reference", "<input #status />", "template reference", "status"],
			["a reference of an `<ng-template>`", "<ng-template #name></ng-template>", "template reference", "name"],
			[
				"a parameter of an arrow function",
				"{{ items.map((name) => name.id) }}",
				"arrow function parameter",
				"name"
			],
			["a member of the base class", "<input #inherited />", "template reference", "inherited"],
			["an accessor", "@let total = 1;", "`@let` declaration", "total"],
			["a method", "<input #describe />", "template reference", "describe"],
			["a signal", "<input #title />", "template reference", "title"],
			["an alias that is the value of another member", "@if (title(); as user) {}", "`@if` alias", "user"]
		])("reports %s", (_name, template, kind, name) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message: memberMessage(kind, name), ruleId }]);
		});

		it("reports a reference that is read above its declaration", () => {
			expect.assertions(1);

			expect(lintInline("<h1>{{ title }}</h1><input #title />")).toHaveLength(1);
		});

		it("reports a declaration on its name", () => {
			expect.assertions(1);

			const code = componentSource("template: `<p>@let name = 1;</p>`");
			const position = offsetPosition(code, code.indexOf("name = 1"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 4 }]);
		});

		it("reports a parameter of an arrow function on its name", () => {
			expect.assertions(1);

			const code = componentSource("template: `{{ items.map((name) => 1) }}`");
			const position = offsetPosition(code, code.indexOf("name)"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 4 }]);
		});

		it("does not exempt an alias that is the value of the member under another name", () => {
			expect.assertions(1);

			expect(lintInline("@if (user$ | async; as user$) {}")).toHaveLength(1);
		});
	});

	describe("references named like a query of the component", () => {
		it.each([
			["a reference whose query only the class reads", "<dialog #dialog></dialog>"],
			[
				"a reference of a block, whose query the class reads",
				"@if (title()) { <p>{{ name }}</p> } @else { <dialog #dialog></dialog> }"
			],
			[
				"a reference of an `<ng-template>`, whose query the template reads outside it",
				'<button [attr.aria-controls]="dialog()?.nativeElement?.id"></button> <ng-template><dialog #dialog></dialog></ng-template>'
			],
			[
				"a reference that the template reads, whose required query the class reads",
				'<input #menuItem /> <button (click)="menuItem.focus()"></button> {{ menuItem.value }}'
			]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});

		it.each([
			["a query that is given another name", "<p #anchor></p>", "anchor"],
			["a query that reads another value", "<p #native></p>", "native"],
			["a plural query", "<p #panes></p>", "panes"],
			["a content query", "<p #slot></p>", "slot"],
			["a decorated view query", "<p #legacy></p>", "legacy"],
			["a decorated content query", "<p #projected></p>", "projected"],
			["a call of another function named viewChild", "<p #lookalike></p>", "lookalike"]
		])("reports a reference named like %s", (_name, template, name) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([
				{ message: memberMessage("template reference", name), ruleId }
			]);
		});

		it("reports each of the references that share the name of a query", () => {
			expect.assertions(1);

			const template = "@if (title()) { <dialog #dialog></dialog> } @else { <dialog #dialog></dialog> }";

			expect(lintInline(template)).toMatchObject([
				{ message: memberMessage("template reference", "dialog") },
				{ message: memberMessage("template reference", "dialog") }
			]);
		});

		it("reports a reference of a `@for`, of which the query gets one", () => {
			expect.assertions(1);

			expect(lintInline("@for (o of items; track o.id) { <dialog #dialog></dialog> }")).toMatchObject([
				{ message: memberMessage("template reference", "dialog") }
			]);
		});

		it.each([
			["a `@let`", "@let dialog = 1;", "`@let` declaration"],
			["the item of a `@for`", "@for (dialog of items; track dialog.id) {}", "`@for` item"],
			["a variable of an `<ng-template>`", "<ng-template let-dialog></ng-template>", "template variable"]
		])("reports %s named like a query", (_name, template, kind) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message: memberMessage(kind, "dialog") }]);
		});
	});

	describe("names that hide a variable of an enclosing scope", () => {
		it.each([
			[
				"an item of a nested `@for`",
				"@for (o of items; track o.id) { @for (o of items; track o.id) {} }",
				variableMessage("`@for` item", "o", "`@for` item")
			],
			[
				"a `@let` of a nested block",
				"@let x = 1; @if (title()) { @let x = 2; }",
				variableMessage("`@let` declaration", "x", "`@let` declaration")
			],
			[
				"a reference of a nested block",
				"<input #field /> @if (title()) { <input #field /> }",
				variableMessage("template reference", "field", "template reference")
			],
			[
				"a variable of a template in a loop",
				"@for (o of items; track o.id) { <ng-template let-o></ng-template> }",
				variableMessage("template variable", "o", "`@for` item")
			],
			[
				"a parameter of an arrow function",
				"@let x = 1; {{ items.map((x) => x) }}",
				variableMessage("arrow function parameter", "x", "`@let` declaration")
			],
			[
				"a name declared in the scope of the `@empty` of the loop's enclosing block",
				"@if (title(); as t) { @for (o of items; track o.id) {} @empty { @let t = 1; } }",
				variableMessage("`@let` declaration", "t", "`@if` alias")
			],
			[
				"a `@switch` case",
				"@let x = 1; @switch (title()) { @case ('a') { @let x = 2; } }",
				variableMessage("`@let` declaration", "x", "`@let` declaration")
			],
			[
				"a `@defer` part",
				"@let x = 1; @defer { @let x = 2; } @placeholder { @let x = 3; }",
				variableMessage("`@let` declaration", "x", "`@let` declaration")
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template).map((found) => found.message)).toContain(message);
		});

		it("reports an item that hides an outer item once, and not the outer one", () => {
			expect.assertions(1);

			expect(lintInline("@for (o of items; track o.id) { @for (o of items; track o.id) {} }")).toHaveLength(1);
		});

		it("reports the enclosing variable and not the member when a name hides both", () => {
			expect.assertions(1);

			expect(lintInline("@let name = 1; @if (title()) { @let name = 2; }")).toMatchObject([
				{ message: memberMessage("`@let` declaration", "name") },
				{ message: variableMessage("`@let` declaration", "name", "`@let` declaration") }
			]);
		});

		it("reports the alias of the member's own value when an enclosing variable has the name", () => {
			expect.assertions(1);

			expect(lintInline("@let user = 1; @if (title()) { @if (user(); as user) {} }")).toMatchObject([
				{ message: memberMessage("`@let` declaration", "user") },
				{ message: variableMessage("`@if` alias", "user", "`@let` declaration") }
			]);
		});

		it("accepts a name declared twice in the same scope, which Angular rejects itself", () => {
			expect.assertions(1);

			expect(lintInline("@let x = 1; @let x = 2;")).toStrictEqual([]);
		});
	});

	describe("inline templates and host bindings", () => {
		it("leaves a declaration of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `<input #name />`"));

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("lints the template of a component that declares a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[class.busy]": "name" }, template: `<input #name />`');

			expect(lint(code).messages).toMatchObject([{ message: memberMessage("template reference", "name") }]);
		});
	});

	describe("template files", () => {
		it("reports a declaration where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title() }}</h1>", "", "\t<input #status />");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{
					column: 10,
					endColumn: 16,
					endLine: 3,
					line: 3,
					message: memberMessage("template reference", "status")
				}
			]);
		});

		it("accepts a template file that declares no member", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title() }}</h1><input #field />", "panel.html")).toStrictEqual([]);
		});

		it("leaves a declaration that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(`<!-- eslint-disable-next-line ${ruleId} -->`, "<input #status />", "<input #status />");

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once a name that is a member of each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("<input #title />", "shared.html")).toMatchObject([{ messageId: "shadowsMember" }]);
			});

			it("names the components in which the name is a member, when it is in some", () => {
				expect.assertions(1);

				expect(lintTemplate("<input #status />", "shared.html")).toMatchObject([
					{
						message: `In \`First\`, the template reference \`status\` hides the member \`status\` of the component: every read of \`status\` in its scope gets this declaration, not the member. Rename it.`,
						messageId: "shadowsMemberInComponents"
					}
				]);
			});

			it("reports a name that hides a variable of an enclosing scope in every component", () => {
				expect.assertions(1);

				expect(lintTemplate("@let x = 1; @if (true) { @let x = 2; }", "shared.html")).toMatchObject([
					{ messageId: "shadowsVariable" }
				]);
			});
		});
	});
});
