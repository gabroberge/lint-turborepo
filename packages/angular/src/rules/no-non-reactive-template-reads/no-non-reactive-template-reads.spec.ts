import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noNonReactiveTemplateReadsRule } from "./no-non-reactive-template-reads";
import { componentSource } from "./testing/component-source";
import { fixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/no-non-reactive-template-reads";

const WHY =
	"reads a mutable property that is not a signal: assigning it does not notify Angular by itself, so the view only shows the new value when something else triggers change detection. Hold the value in a signal, or make the property `readonly` if it never changes.";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noNonReactiveTemplateReadsRule, code, `${fixtureDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noNonReactiveTemplateReadsRule, code, `${fixtureDir}/${name}`);
}

describe("no-non-reactive-template-reads meta", () => {
	it("warns by default", () => {
		expect.assertions(1);

		expect(noNonReactiveTemplateReadsRule.defaultSeverity).toBe("warn");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noNonReactiveTemplateReadsRule.meta?.docs?.recommended).toBe(false);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-non-reactive-template-reads", { timeout: 30_000 }, () => {
	describe("reactive and constant reads", () => {
		it.each([
			["a signal", "{{ title() }}"],
			["a signal input", '<p [title]="size()"></p>'],
			["data derived from a signal", "{{ user().name }} {{ user().tags.length }}"],
			["a signal of a store", "{{ store.count() }}"],
			["the async pipe on a readonly observable", "@if (user$ | async; as person) { {{ person.name }} }"],
			["a constant", "{{ limit }} {{ Level.High }} {{ constants.nested.open }}"],
			["an input of the component", "{{ label }}"],
			["a name the template declares", "@for (item of items; track item.id) { {{ item.name }} {{ $index }} }"],
			["a method and an accessor", "{{ describe() }} {{ total }}"],
			["the reads of an event handler", '<button (click)="count = count + 1"></button>']
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("non-reactive reads", () => {
		it.each([
			["a mutable property of the component", "{{ count }}", "count"],
			["a mutable property of a readonly object", "{{ owner.name }}", "owner.name"],
			["a mutable property of a store", "{{ store.user.name }}", "store.user"],
			["a mutable property that holds an observable", "{{ stream$ | async }}", "stream$"],
			["the length of a mutable array", "@if (items.length) { <p></p> }", "items.length"],
			["a mutable property bound to an attribute", '<p [title]="current?.name"></p>', "current"]
		])("reports %s", (_name, template, path) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message: `\`${path}\` ${WHY}`, ruleId }]);
		});

		it("reports the read on the name of the mutable property", () => {
			expect.assertions(1);

			const code = componentSource("template: `<p>{{ owner.name }}</p>`");
			const position = offsetPosition(code, code.indexOf("name }}"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 4 }]);
		});

		it("reports once the reads that follow a mutable property", () => {
			expect.assertions(1);

			expect(lintInline("{{ options.nested.open }}")).toHaveLength(1);
		});

		it("reports a mutable property read by a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[class.busy]": "count" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ message: `\`count\` ${WHY}` }]);
		});

		it("leaves a read of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ count }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a non-reactive read where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title() }}</h1>", "", "\t<p>{{ state.loading }}</p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 14, endColumn: 21, endLine: 3, line: 3, message: `\`state.loading\` ${WHY}` }
			]);
		});

		it("accepts a template file that reads signals", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title() }}</h1>", "panel.html")).toStrictEqual([]);
		});

		it("leaves a read that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				`<!-- eslint-disable-next-line ${ruleId} -->`,
				"<p>{{ count }}</p>",
				"<p>{{ count }}</p>"
			);

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once a read that is not reactive in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ count }}", "shared.html")).toMatchObject([{ messageId: "nonReactiveRead" }]);
			});

			it("names the components in which a read is not reactive, when it is in some", () => {
				expect.assertions(1);

				expect(lintTemplate("{{ total }}", "shared.html")).toMatchObject([
					{ message: `In \`First\`, \`total\` ${WHY}`, messageId: "nonReactiveReadInComponents" }
				]);
			});
		});
	});
});
