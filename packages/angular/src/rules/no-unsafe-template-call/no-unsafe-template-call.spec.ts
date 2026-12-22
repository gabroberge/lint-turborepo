import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noUnsafeTemplateCallRule } from "./no-unsafe-template-call";
import { componentSource } from "./testing/component-source";
import { projectDir } from "./testing/fixture-dir";

const ruleId = "angular/no-unsafe-template-call";
const message =
	"A value typed `any` is called, so neither the call nor its arguments are checked. Give the callee a type.";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noUnsafeTemplateCallRule, code, `${projectDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noUnsafeTemplateCallRule, code, `${projectDir}/${name}`);
}

describe("no-unsafe-template-call meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateCallRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateCallRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(noUnsafeTemplateCallRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-unsafe-template-call", { timeout: 30_000 }, () => {
	describe("safe calls", () => {
		it.each([
			["a method of the component", "{{ format(total()) }}"],
			["a signal", "{{ total() }}"],
			["a method of a typed member", '<button (click)="api.save($event.type)">x</button>'],
			["a callee typed Function", "{{ callback() }}"],
			["a callee typed unknown", "{{ mystery() }}"],
			["a name the component does not declare", "{{ missing() }}"],
			["a call of a cast", "{{ $any(legacy)() }}"],
			["a call of a member of a cast", "{{ $any(legacy).format() }}"],
			["a call of a member of a cast, in an event handler", '<button (click)="$any(legacy).save()">x</button>'],
			["a value typed any that is not called", "{{ legacy }}"],
			["a callee that is typed once the template narrows it", "@if (api) { {{ api.save('') }} }"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("unsafe calls", () => {
		it.each([
			["a call of a member of any", "{{ legacy.format(total()) }}"],
			["a call of a value typed any", "{{ legacy() }}"],
			["a safe call", "{{ legacy?.() }}"],
			["a safe call of a member of any", "{{ legacy.format?.() }}"],
			["a tagged template", "{{ legacy\\`text\\` }}"],
			["a call of an event handler", '<button (click)="legacy.save($event)">x</button>'],
			["a call of an element typed any", "{{ rows()[0]() }}"],
			["a call of a variable without a typed context", "<ng-template let-action>{{ action() }}</ng-template>"],
			["a call of an item of a list typed any", "@for (item of anyList; track $index) { {{ item() }} }"],
			["a call of the result of a call typed any", "{{ legacy()() }}"]
		])("reports %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template).map((found) => found.message)).toContain(message);
		});

		it("reports one call per call of the expression", () => {
			expect.assertions(1);

			expect(lintInline("{{ legacy() + legacy.format() }}")).toHaveLength(2);
		});

		it("reports a call of a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[title]": "legacy()" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ messageId: "unsafeCall", ruleId }]);
		});

		it("reports a call of the track expression of a @for", () => {
			expect.assertions(1);

			expect(lintInline("@for (item of anyList; track legacy(item)) {}")).toMatchObject([
				{ messageId: "unsafeCall", ruleId }
			]);
		});

		it("reports the callee", () => {
			expect.assertions(1);

			const code = componentSource("template: `{{ legacy.format(total()) }}`");
			const position = offsetPosition(code, code.indexOf("legacy.format"));

			expect(lint(code).messages).toMatchObject([
				{ ...position, endColumn: position.column + "legacy.format".length, message, ruleId }
			]);
		});

		it("leaves a call of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ legacy() }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a call where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "\t<p>{{ legacy.format() }}</p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 8, endColumn: 21, endLine: 3, line: 3, messageId: "unsafeCall" }
			]);
		});

		it("accepts a template file whose calls are typed", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title.toString() }}</h1>", "panel.html")).toStrictEqual([]);
		});

		it("leaves a call that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(`<!-- eslint-disable-next-line ${ruleId} -->`, "{{ legacy() }}", "{{ legacy() }}");

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("accepts a call that is typed in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ title.toString() }}", "shared.html")).toStrictEqual([]);
			});

			it("names the components in which a call is unsafe, when it is not in each", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ run() }}", "shared.html")).toMatchObject([
					{
						message:
							"A value typed `any` in `First` is called, so neither the call nor its arguments are checked there. Give the callee a type.",
						messageId: "unsafeCallInComponents"
					}
				]);
			});
		});
	});
});
