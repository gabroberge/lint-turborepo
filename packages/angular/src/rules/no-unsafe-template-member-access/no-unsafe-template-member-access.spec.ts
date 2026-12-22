import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noUnsafeTemplateMemberAccessRule } from "./no-unsafe-template-member-access";
import { componentSource } from "./testing/component-source";
import { projectDir } from "./testing/fixture-dir";

const ruleId = "angular/no-unsafe-template-member-access";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noUnsafeTemplateMemberAccessRule, code, `${projectDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noUnsafeTemplateMemberAccessRule, code, `${projectDir}/${name}`);
}

/** The names that the messages for the inline `template` report, in order. */
function reportedNames(template: string): string[] {
	return lintInline(template).map((message) => /^`(\w+)`/.exec(message.message)?.[1] ?? "");
}

describe("no-unsafe-template-member-access meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateMemberAccessRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateMemberAccessRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateMemberAccessRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-unsafe-template-member-access", { timeout: 30_000 }, () => {
	describe("safe reads", () => {
		it.each([
			["a typed member", "{{ owner.name }}"],
			["a member of a signal value", "{{ users()[0].name }}"],
			["a member read safely from a nullable value", "{{ user()?.name }}"],
			["a typed receiver read with a key typed any", "{{ labels[anyKey] }}"],
			["a member of an unknown value", "{{ mystery }}"],
			["a name the component does not declare", "{{ missing.name }}"],
			["a member that does not exist on a typed value", "{{ owner.missing }}"],
			["a member of a cast", "{{ $any(payload).user }}"],
			["a member chain that starts at a cast", "{{ $any(payload).user.name }}"],
			["a key read from a cast", "{{ $any(payload)[0] }}"],
			["the value that is itself any", "{{ payload }}"],
			[
				"a member of a variable whose context is typed",
				'<ng-container *ngFor="let user of users()">{{ user.name }}</ng-container>'
			]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("unsafe reads", () => {
		it.each([
			[
				"a property read",
				"{{ payload.user }}",
				"`user` is read from a value typed `any`, so the read is unchecked. Give the receiver a type."
			],
			[
				"a safe property read",
				"{{ payload?.user }}",
				"`user` is read from a value typed `any`, so the read is unchecked. Give the receiver a type."
			],
			[
				"a keyed read",
				"{{ payload[0] }}",
				"A key is read from a value typed `any`, so the read is unchecked. Give the receiver a type."
			],
			[
				"a safe keyed read",
				"{{ payload?.[0] }}",
				"A key is read from a value typed `any`, so the read is unchecked. Give the receiver a type."
			],
			[
				"a member of an element typed any",
				"{{ rows()[0].label }}",
				"`label` is read from a value typed `any`, so the read is unchecked. Give the receiver a type."
			],
			[
				"a member of a variable without a typed context",
				"<ng-template let-row>{{ row.total }}</ng-template>",
				"`total` is read from a value typed `any`, so the read is unchecked. Give the receiver a type."
			],
			[
				"a member of an item of a list typed any",
				"@for (item of anyList; track $index) { {{ item.name }} }",
				"`name` is read from a value typed `any`, so the read is unchecked. Give the receiver a type."
			],
			[
				"a member of a null-asserted value",
				"{{ payload!.user }}",
				"`user` is read from a value typed `any`, so the read is unchecked. Give the receiver a type."
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports the first member of a chain only", () => {
			expect.assertions(1);

			expect(reportedNames("{{ payload.user.name }}")).toStrictEqual(["user"]);
		});

		it("reports a member of the result of a call on any, which is any again", () => {
			expect.assertions(1);

			expect(reportedNames("{{ payload.format().name }}")).toStrictEqual(["format", "name"]);
		});

		it("reports each chain of an expression", () => {
			expect.assertions(1);

			expect(reportedNames("{{ payload.a + payload.b.c }}")).toStrictEqual(["a", "b"]);
		});

		it("reports a member read by an event handler", () => {
			expect.assertions(1);

			expect(lintInline('<button (click)="payload.user = null">x</button>')).toMatchObject([
				{ messageId: "unsafeMember", ruleId }
			]);
		});

		it("reports a member read by a property binding", () => {
			expect.assertions(1);

			expect(lintInline('<p [title]="payload.user"></p>')).toMatchObject([{ messageId: "unsafeMember", ruleId }]);
		});

		it("reports a member read by the track expression of a @for", () => {
			expect.assertions(1);

			expect(lintInline("@for (item of anyList; track item.id) {}")).toMatchObject([
				{ messageId: "unsafeMember", ruleId }
			]);
		});

		it("reports a member read by a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[title]": "payload.user" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ messageId: "unsafeMember", ruleId }]);
		});

		it("reports the name of a property read", () => {
			expect.assertions(1);

			const code = componentSource("template: `{{ payload.user }}`");
			const position = offsetPosition(code, code.indexOf("user"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 4 }]);
		});

		it("reports the brackets of a keyed read", () => {
			expect.assertions(1);

			const code = componentSource("template: `{{ payload[0 + 1] }}`");
			const position = offsetPosition(code, code.indexOf("[0"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 7 }]);
		});

		it("leaves a member of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ payload.user }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a member where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "\t<p>{{ payload.user }}</p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 16, endColumn: 20, endLine: 3, line: 3, messageId: "unsafeMember" }
			]);
		});

		it("accepts a template file whose reads are typed", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title.length }}</h1>", "panel.html")).toStrictEqual([]);
		});

		it("leaves a member that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(`<!-- eslint-disable-next-line ${ruleId} -->`, "{{ payload.a }}", "{{ payload.b }}");

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once a member that is read from any in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ title.length }}{{ value.name }}", "shared.html")).toMatchObject([
					{ messageId: "unsafeMemberInComponents" }
				]);
			});

			it("names the components in which a member is read from any, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ value.name }}", "shared.html")).toMatchObject([
					{
						message:
							"`name` is read from a value typed `any` in `First`, so the read is unchecked there. Give the receiver a type.",
						messageId: "unsafeMemberInComponents"
					}
				]);
			});

			it("names the components in which a key is read from any, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ value[0] }}", "shared.html")).toMatchObject([
					{
						message:
							"A key is read from a value typed `any` in `First`, so the read is unchecked there. Give the receiver a type.",
						messageId: "unsafeKeyInComponents"
					}
				]);
			});
		});
	});
});
