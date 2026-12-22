import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { preferProtectedTemplateMembersRule } from "./prefer-protected-template-members";
import { componentSource } from "./testing/component-source";
import { protectedMembersFixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/prefer-protected-template-members";

/** Lint `code` as the TypeScript file `name` of the fixture project, by default its component file. */
function lint(code: string, name = "component.ts"): LintResult {
	return lintComponentFile(preferProtectedTemplateMembersRule, code, `${protectedMembersFixtureDir}/${name}`);
}

/** Lint `Orders` with `template` inline and `members` as its body. */
function lintInline(template: string, ...members: string[]): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``, ...members)).messages;
}

/** Lint the fixture project's TypeScript file `name` as written on disk. */
function lintOnDisk(name: string): Linter.LintMessage[] {
	return lint(readFileSync(`${protectedMembersFixtureDir}/${name}`, "utf8"), name).messages;
}

/** The message for the member `name`. */
function message(name: string): string {
	return `Outside its class, only the component's template uses \`${name}\`: declare it \`protected\`, as the Angular style guide recommends for template members.`;
}

describe("prefer-protected-template-members meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(preferProtectedTemplateMembersRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(preferProtectedTemplateMembersRule.meta?.docs?.recommended).toBe(false);
	});

	it("has no option and no fix", () => {
		expect.assertions(2);

		expect(preferProtectedTemplateMembersRule.meta?.schema).toStrictEqual([]);
		expect(preferProtectedTemplateMembersRule.meta?.fixable).toBeUndefined();
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("prefer-protected-template-members", { timeout: 30_000 }, () => {
	describe("template-only members", () => {
		it.each([
			["a field read by an interpolation", "{{ total }}", "total = 0;"],
			["a field written with public", "{{ total }}", "public total = 0;"],
			["a signal", "{{ total() }}", "readonly total = signal(0);"],
			["a computed signal", "{{ total() }}", "readonly total = computed(() => 0);"],
			["a method called by an event listener", '<button (click)="total()"></button>', "total(): void {}"],
			["a field an event listener assigns", '<button (click)="total = 1"></button>', "total = 0;"],
			[
				"a method of a track expression",
				"@for (item of [1]; track total(item)) {}",
				"total(item: number): number { return item; }"
			],
			["a field a @let reads", "@let doubled = total * 2; {{ doubled }}", "total = 0;"],
			["a field read through this", "{{ this.total }}", "total = 0;"],
			["a getter", "{{ total }}", "get total(): number { return 0; }"]
		])("reports %s", (_name, template, member) => {
			expect.assertions(1);

			expect(lintInline(template, member)).toMatchObject([{ message: message("total"), ruleId }]);
		});

		it("reports the member on its name", () => {
			expect.assertions(1);

			const code = componentSource("template: `{{ total }}`", "readonly total = 0;");
			const position = offsetPosition(code, code.indexOf("total = 0"));

			expect(lint(code).messages).toMatchObject([
				{ ...position, endColumn: position.column + 5, endLine: position.line }
			]);
		});

		it("reports a member of a host binding and a member of a host listener", () => {
			expect.assertions(1);

			const code = componentSource(
				'host: { "[class.active]": "active", "(click)": "toggle()" }, template: ``',
				"active = false;",
				"toggle(): void {}"
			);

			expect(lint(code).messages).toMatchObject([{ message: message("active") }, { message: message("toggle") }]);
		});

		it("reports a member bound two-way", () => {
			expect.assertions(1);

			const code = lines(
				'import { Component, model } from "@angular/core";',
				"",
				'@Component({ selector: "app-toggle", template: "" })',
				"export class Toggle {",
				"	readonly on = model(false);",
				"}",
				"",
				'@Component({ imports: [Toggle], selector: "app-orders", template: `<app-toggle [(on)]="open" />` })',
				"export class Orders {",
				"	open = false;",
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ message: message("open") }]);
		});

		it("reports a parameter property", () => {
			expect.assertions(1);

			const code = lines(
				'import { Component, ElementRef } from "@angular/core";',
				"",
				'@Component({ selector: "app-orders", template: `{{ host.nativeElement }}` })',
				"export class Orders {",
				"	constructor(public readonly host: ElementRef) {}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ message: message("host") }]);
		});

		it("reports a member that a template file uses, in the component file", () => {
			expect.assertions(1);

			const code = readFileSync(`${protectedMembersFixtureDir}/panel.ts`, "utf8");
			const position = offsetPosition(code, code.indexOf("title:"));

			expect(lint(code, "panel.ts").messages).toMatchObject([
				{ ...position, message: message("title") },
				{ message: message("toggle") }
			]);
		});

		it("judges each component of a shared template file with its own members", () => {
			expect.assertions(1);

			expect(lintOnDisk("shared.ts")).toMatchObject([{ line: 5, message: message("title") }]);
		});

		it("leaves a member that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(
				`/* eslint-disable ${ruleId} */`,
				componentSource("template: `{{ total }}`", "total = 0;")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("members that are not reported", () => {
		it.each([
			["a protected member", "{{ total }}", "protected total = 0;"],
			["a private member", "{{ total }}", "private total = 0;"],
			["a public member the template does not use", "", "total = 0;"],
			["a static member", "", "static total = 0;"],
			["a signal input", "{{ total() }}", "readonly total = input(0);"],
			["a model", "{{ total() }}", "readonly total = model(0);"],
			["an output", '<button (click)="total.emit()"></button>', "readonly total = output();"],
			["an output from an observable", "{{ total }}", "readonly total = outputFromObservable(of(1));"],
			["a view query", "{{ total() }}", 'readonly total = viewChild("ref");'],
			["a member named like a @let of the template", "@let total = 1; {{ total }}", "total = 0;"],
			["a member named like a #ref of the template", "<p #total></p>{{ total }}", "total = 0;"]
		])("accepts %s", (_name, template, member) => {
			expect.assertions(1);

			expect(lintInline(template, member)).toStrictEqual([]);
		});

		it.each([
			["a decorated input", "Input", "", "@Input() total = 0;"],
			["a member with a host binding decorator", "HostBinding", "", '@HostBinding("class.total") total = false;'],
			["an input listed in the decorator", "Input", 'inputs: ["total"], ', "total = 0;"]
		])("accepts %s", (_name, decorator, metadata, member) => {
			expect.assertions(1);

			const code = lines(
				`import { Component, ${decorator} } from "@angular/core";`,
				`@Component({ ${metadata}selector: "app-orders", template: \`{{ total }}\` })`,
				"export class Orders {",
				`	${member}`,
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it.each([
			["implements an interface member", "interface Named { label: string }", "implements Named", "label = '';"],
			[
				"overrides a member of a base class",
				"class Base { label = ''; }",
				"extends Base",
				"override label = '';"
			],
			["redeclares a member of a base class", "class Base { label = ''; }", "extends Base", "label = '';"]
		])("accepts a member that %s", (_name, base, heritage, member) => {
			expect.assertions(1);

			const code = lines(
				'import { Component } from "@angular/core";',
				base,
				`@Component({ selector: "app-orders", template: \`{{ label }}\` })`,
				`export class Orders ${heritage} {`,
				`	${member}`,
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("accepts a member that another file of the program uses, and reports the others", () => {
			expect.assertions(1);

			expect(lintOnDisk("cart.ts")).toMatchObject([{ message: message("total") }]);
		});

		it("accepts a member that another class of the file uses", () => {
			expect.assertions(1);

			const code = lines(
				componentSource("template: `{{ total }}`", "total = 0;"),
				"export function totalOf(orders: Orders): number {",
				"	return orders.total;",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports nothing in a template file", () => {
			expect.assertions(1);

			expect(
				lintTemplateFile(
					preferProtectedTemplateMembersRule,
					"{{ title }}",
					`${protectedMembersFixtureDir}/panel.html`
				)
			).toStrictEqual([]);
		});
	});
});
