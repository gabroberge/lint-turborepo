import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noUnusedComponentMembersRule } from "./no-unused-component-members";
import { componentSource } from "./testing/component-source";
import { unusedMembersFixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/no-unused-component-members";

/** Lint `code` as the TypeScript file `name` of the fixture project, by default its component file. */
function lint(code: string, name = "component.ts"): LintResult {
	return lintComponentFile(noUnusedComponentMembersRule, code, `${unusedMembersFixtureDir}/${name}`);
}

/** Lint `Panel` with `template` inline and `members` as its body. */
function lintInline(template: string, ...members: string[]): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``, ...members)).messages;
}

/** Lint the fixture project's TypeScript file `name` as written on disk. */
function lintOnDisk(name: string): Linter.LintMessage[] {
	return lint(readFileSync(`${unusedMembersFixtureDir}/${name}`, "utf8"), name).messages;
}

/** The message for the member `name`. */
function message(name: string): string {
	return `Nothing in its class, its template or its host bindings uses \`${name}\`: remove it.`;
}

describe("no-unused-component-members meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noUnusedComponentMembersRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noUnusedComponentMembersRule.meta?.docs?.recommended).toBe(false);
	});

	it("has no option and no fix", () => {
		expect.assertions(2);

		expect(noUnusedComponentMembersRule.meta?.schema).toStrictEqual([]);
		expect(noUnusedComponentMembersRule.meta?.fixable).toBeUndefined();
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-unused-component-members", { timeout: 30_000 }, () => {
	describe("unused members", () => {
		it.each([
			["a private field", "private total = 0;"],
			["a protected field", "protected total = 0;"],
			["a protected method", "protected total(): void {}"],
			["a private accessor pair", "private get total(): number { return 0; }"],
			[
				"a method that only calls itself",
				"private total(count: number): number { return this.total(count - 1); }"
			]
		])("reports %s", (_name, member) => {
			expect.assertions(1);

			expect(lintInline("", member)).toMatchObject([{ message: message("total"), ruleId }]);
		});

		it("reports the member on its name", () => {
			expect.assertions(1);

			const code = componentSource("template: ``", "protected readonly total = 0;");
			const position = offsetPosition(code, code.indexOf("total = 0"));

			expect(lint(code).messages).toMatchObject([
				{ ...position, endColumn: position.column + 5, endLine: position.line }
			]);
		});

		it("reports the members that TypeScript's noUnusedLocals misjudges in a component", () => {
			expect.assertions(1);

			const code = componentSource(
				"template: `{{ secret }} {{ shown }}`",
				"private secret = 1;",
				"private unusedPrivate = 2;",
				"protected shown = 3;",
				"protected unusedProtected = 4;"
			);

			expect(lint(code).messages).toMatchObject([
				{ message: message("unusedPrivate") },
				{ message: message("unusedProtected") }
			]);
		});

		it("reports an unused parameter property", () => {
			expect.assertions(1);

			const code = lines(
				'import { Component, ElementRef } from "@angular/core";',
				"",
				'@Component({ selector: "app-panel", template: "" })',
				"export class Panel {",
				"	constructor(private readonly host: ElementRef) {}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ message: message("host") }]);
		});

		it("reports a member that its template file does not use, in the component file", () => {
			expect.assertions(1);

			const code = readFileSync(`${unusedMembersFixtureDir}/panel.ts`, "utf8");
			const position = offsetPosition(code, code.indexOf("clear"));

			expect(lint(code, "panel.ts").messages).toMatchObject([{ ...position, message: message("clear") }]);
		});

		it("judges each component of a shared template file with its own members", () => {
			expect.assertions(1);

			expect(lintOnDisk("shared.ts")).toMatchObject([{ line: 10, message: message("subtitle") }]);
		});

		it("leaves a member that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: ``", "private total = 0;"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("used members", () => {
		it.each([
			["an interpolation", "{{ total }}", "protected total = 0;"],
			[
				"a track expression",
				"@for (item of [1]; track total(item)) {}",
				"protected total(item: number): number { return item; }"
			],
			["a @let", "@let doubled = total * 2; {{ doubled }}", "protected total = 0;"],
			["an event listener", '<button (click)="total()"></button>', "protected total(): void {}"],
			["an assignment of an event listener", '<button (click)="total = 1"></button>', "protected total = 0;"],
			["a read through this", "{{ this.total }}", "protected total = 0;"],
			["a private member the template reads", "{{ total }}", "private total = 0;"]
		])("accepts a member that %s uses", (_name, template, member) => {
			expect.assertions(1);

			expect(lintInline(template, member)).toStrictEqual([]);
		});

		it.each([
			["a read", "private total = 0;", "{{ read() }}", "protected read(): number { return this.total; }"],
			[
				"a write",
				"private total = 0;",
				'<p (click)="reset()"></p>',
				"protected reset(): void { this.total = 1; }"
			],
			[
				"an element access",
				"private total = 0;",
				"{{ read() }}",
				"protected read(): number { return this['total']; }"
			],
			[
				"a signal write only",
				"private readonly total = signal(0);",
				'<p (click)="reset()"></p>',
				"protected reset(): void { this.total.set(1); }"
			]
		])("accepts a member that the class uses by %s", (_name, member, template, user) => {
			expect.assertions(1);

			expect(lintInline(template, member, user)).toStrictEqual([]);
		});

		it("accepts a member of a host binding and a member of a host listener", () => {
			expect.assertions(1);

			const code = componentSource(
				'host: { "[class.active]": "active", "(click)": "toggle()" }, template: ``',
				"protected active = false;",
				"protected toggle(): void {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("accepts a member bound two-way", () => {
			expect.assertions(1);

			const code = lines(
				'import { Component, model } from "@angular/core";',
				"",
				'@Component({ selector: "app-toggle", template: "" })',
				"export class Toggle {",
				"	readonly on = model(false);",
				"}",
				"",
				'@Component({ imports: [Toggle], selector: "app-panel", template: `<app-toggle [(on)]="open" />` })',
				"export class Panel {",
				"	protected open = false;",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("members that are not judged", () => {
		it.each([
			["a public member", "total = 0;"],
			["a static member", "private static total = 0;"],
			["a protected input", "protected readonly total = input(0);"],
			["a lifecycle hook", "protected ngOnDestroy(): void {}"],
			["a decorated member", '@HostListener("click") protected total(): void {}'],
			["a field that keeps an effect", "private readonly total = effect(() => {});"],
			["a field that keeps a render hook", "private readonly total = afterNextRender(() => {});"],
			["a field that keeps a subscription", "private readonly total = interval(1).subscribe();"],
			["an ES private member", "#total = 0;"]
		])("accepts %s", (_name, member) => {
			expect.assertions(1);

			expect(lintInline("", member)).toStrictEqual([]);
		});

		it.each([
			[
				"implements an interface member",
				"interface Named { label: string }",
				"implements Named",
				"protected label = '';"
			],
			[
				"overrides a member of a base class",
				"class Base { protected label = ''; }",
				"extends Base",
				"protected override label = '';"
			],
			["implements a lifecycle interface", "", "implements OnInit", "ngOnInit(): void {}"]
		])("accepts a member that %s", (_name, base, heritage, member) => {
			expect.assertions(1);

			const code = lines(
				'import { Component, OnInit } from "@angular/core";',
				base,
				'@Component({ selector: "app-panel", template: "" })',
				`export class Panel ${heritage} {`,
				`	${member}`,
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it.each([
			[
				"that another class extends",
				componentSource("template: ``", "private total = 0;").concat("\nexport class Wider extends Panel {}")
			],
			[
				"that is abstract",
				componentSource("template: ``", "private total = 0;").replace("export class", "export abstract class")
			],
			[
				"that reads this by a variable key",
				componentSource(
					"template: ``",
					"private total = 0;",
					"protected read(key: 'total'): number { return this[key]; }"
				)
			],
			["whose template does not parse", componentSource("template: `@if (true) {`", "private total = 0;")],
			[
				"whose template file does not exist",
				componentSource('templateUrl: "./missing.html"', "private total = 0;")
			]
		])("accepts the members of a component %s", (_name, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("accepts the members of a component that a class of another file extends", () => {
			expect.assertions(1);

			expect(lintOnDisk("base.ts")).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports nothing in a template file", () => {
			expect.assertions(1);

			expect(
				lintTemplateFile(noUnusedComponentMembersRule, "", `${unusedMembersFixtureDir}/panel.html`)
			).toStrictEqual([]);
		});
	});
});
