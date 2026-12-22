import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noUnsafeTemplateAssignmentRule } from "./no-unsafe-template-assignment";
import { componentSource } from "./testing/component-source";
import { projectDir } from "./testing/fixture-dir";

const ruleId = "angular/no-unsafe-template-assignment";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noUnsafeTemplateAssignmentRule, code, `${projectDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noUnsafeTemplateAssignmentRule, code, `${projectDir}/${name}`);
}

/** The message for an expression typed `any` bound to the input `input`, which accepts `accepted`. */
function messageFor(input: string, accepted: string): string {
	return `An expression typed \`any\` is bound to the input \`${input}\`, which accepts \`${accepted}\`, so the binding is unchecked. Give the expression a type.`;
}

describe("no-unsafe-template-assignment meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateAssignmentRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateAssignmentRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateAssignmentRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-unsafe-template-assignment", { timeout: 30_000 }, () => {
	describe("accepted bindings", () => {
		it.each([
			["a typed value", '<app-card [title]="label" />'],
			["a signal read", '<app-card [required]="count()" />'],
			["an input that accepts unknown", '<app-card [anything]="payload" />'],
			["an input that accepts any", '<app-card [anyAny]="payload" />'],
			["an input of a model", '<app-card [(open)]="mystery" />'],
			["any nested in the value", '<app-card [list]="rows()" />'],
			["a cast", '<app-card [title]="$any(payload).name" />'],
			["a name the component does not declare", '<app-card [title]="missing" />'],
			["a DOM property", '<input [value]="payload.name" [disabled]="payload.off" />'],
			["a property of an element with no input of that name", '<app-card [hidden]="payload.hidden" />'],
			["an attribute binding", '<app-card [attr.title]="payload.name" />'],
			["a class binding", '<app-card [class.active]="payload.active" />'],
			["a style binding", '<app-card [style.width.px]="payload.width" />'],
			["an event handler", '<app-card (click)="label = payload.name" />'],
			["an input set by a static attribute", '<app-card title="payload" />'],
			["a @let", "@let total = payload.total; {{ total }}"],
			[
				"an input whose transform is a function the compiler resolves outside the assignment",
				'<app-card [flag]="payload.flag" />'
			]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("unsafe bindings", () => {
		it.each([
			["a signal input", '<app-card [title]="payload.title" />', "title", "string"],
			["a required signal input", '<app-card [required]="payload.count" />', "required", "number"],
			["a decorator input", '<app-card [oldTitle]="payload.title" />', "oldTitle", "string"],
			["an input with a transform", '<app-card [count]="payload.count" />', "count", "string | number"],
			["an input typed with an array", '<app-card [list]="payload.list" />', "list", "string[]"],
			["a two-way binding", '<app-card [(open)]="payload.open" />', "open", "boolean"],
			["a value typed any itself", '<app-card [title]="payload" />', "title", "string"],
			["an element typed any", '<app-card [title]="rows()[0]" />', "title", "string"],
			["a structural directive", '<p *appWhen="payload.visible"></p>', "appWhen", "boolean"],
			[
				"the else of a structural directive",
				'<p *appWhen="true; else payload.other"></p>',
				"appWhenElse",
				"string | undefined"
			],
			[
				"an input of an `ng-template`",
				'<ng-template [appWhen]="payload.visible"></ng-template>',
				"appWhen",
				"boolean"
			]
		])("reports %s", (_name, template, input, accepted) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message: messageFor(input, accepted), ruleId }]);
		});

		it("reports each binding of an element", () => {
			expect.assertions(1);

			expect(lintInline('<app-card [title]="payload.a" [list]="payload.b" />')).toHaveLength(2);
		});

		it("reports a binding inside a block", () => {
			expect.assertions(1);

			expect(lintInline('@if (count()) { <app-card [title]="payload.a" /> }')).toMatchObject([
				{ messageId: "unsafeAssignment", ruleId }
			]);
		});

		it("reports the bound expression", () => {
			expect.assertions(1);

			const code = componentSource('template: `<app-card [title]="payload.title" />`');
			const position = offsetPosition(code, code.indexOf("payload.title"));

			expect(lint(code).messages).toMatchObject([
				{ ...position, endColumn: position.column + "payload.title".length }
			]);
		});

		it("leaves a binding of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(
				`/* eslint-disable ${ruleId} */`,
				componentSource('template: `<app-card [title]="payload.title" />`')
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a binding where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", '\t<app-card [title]="payload.name" />');

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 21, endColumn: 33, endLine: 3, line: 3, messageId: "unsafeAssignment" }
			]);
		});

		it("accepts a template file whose bindings are typed", () => {
			expect.assertions(1);

			expect(lintTemplate('<app-card [title]="title" />', "panel.html")).toStrictEqual([]);
		});

		it("leaves a binding that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				`<!-- eslint-disable-next-line ${ruleId} -->`,
				'<app-card [title]="payload.a" />',
				'<app-card [title]="payload.b" />'
			);

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("accepts a value that is typed in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate('<app-card [title]="title()" />', "shared.html")).toStrictEqual([]);
			});

			it("names the components in which a value is any, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate('<app-card [title]="value" />', "shared.html")).toMatchObject([
					{
						message:
							"An expression typed `any` in `First` is bound to the input `title`, which accepts `string`, so the binding is unchecked there. Give the expression a type.",
						messageId: "unsafeAssignmentInComponents"
					}
				]);
			});
		});
	});
});
