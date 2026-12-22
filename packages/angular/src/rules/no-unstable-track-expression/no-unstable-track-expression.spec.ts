import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noUnstableTrackExpressionRule } from "./no-unstable-track-expression";
import { componentSource } from "./testing/component-source";
import { fixtureProject } from "./testing/fixture-project";

const ruleId = "angular/no-unstable-track-expression";

const NEW_IDENTITY =
	"`@for` compares keys by identity, so every row is destroyed and recreated on each change. Track a primitive key, such as a property that identifies the item, or a string built from several properties.";
const CONSTANT_KEY =
	"it is not called, so every item gets the same key. Call it, or track a property that identifies the item.";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noUnstableTrackExpressionRule, code, `${fixtureProject}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noUnstableTrackExpressionRule, code, `${fixtureProject}/${name}`);
}

describe("no-unstable-track-expression meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(noUnstableTrackExpressionRule.defaultSeverity).toBe("error");
	});

	it("is a problem rule", () => {
		expect.assertions(1);

		expect(noUnstableTrackExpressionRule.meta?.type).toBe("problem");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noUnstableTrackExpressionRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(noUnstableTrackExpressionRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-unstable-track-expression", { timeout: 30_000 }, () => {
	describe("stable keys", () => {
		it.each([
			["a property", "@for (item of items; track item.id) { <p></p> }"],
			["a concatenation", "@for (item of items; track item.id + '-' + item.sku) { <p></p> }"],
			["the index", "@for (item of items; track $index) { <p></p> }"],
			["the item", "@for (item of items; track item) { <p></p> }"],
			["a called function", "@for (item of items; track trackById($index, item)) { <p></p> }"],
			["a called signal", "@for (item of items; track item.version()) { <p></p> }"],
			["a literal that is part of the key", "@for (item of items; track { id: item.id }.id) { <p></p> }"],
			["a value Angular types as any", "@for (item of items; track anything) { <p></p> }"],
			["a ngFor with a trackBy", '<p *ngFor="let item of items; trackBy: trackById"></p>']
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("unstable keys", () => {
		it.each([
			[
				"an object literal",
				"@for (item of items; track { id: item.id }) { <p></p> }",
				`The \`track\` expression gives a new object literal each time it is evaluated. ${NEW_IDENTITY}`
			],
			[
				"an array literal",
				"@for (item of items; track [item.id, item.sku]) { <p></p> }",
				`The \`track\` expression gives a new array literal each time it is evaluated. ${NEW_IDENTITY}`
			],
			[
				"an arrow function",
				"@for (item of items; track (x) => x) { <p></p> }",
				`The \`track\` expression gives a new arrow function each time it is evaluated. ${NEW_IDENTITY}`
			],
			[
				"a literal after ??",
				"@for (item of items; track item.id ?? { id: $index }) { <p></p> }",
				`The \`track\` expression gives a new object literal each time it is evaluated. ${NEW_IDENTITY}`
			],
			[
				"a function property that is not called",
				"@for (item of items; track trackById) { <p></p> }",
				`The \`track\` expression is \`(_index: number, item: Item) => number\`: ${CONSTANT_KEY}`
			],
			[
				"a method that is not called",
				"@for (item of items; track keyOf) { <p></p> }",
				`The \`track\` expression is \`(item: Item) => number\`: ${CONSTANT_KEY}`
			],
			[
				"a signal that is not called",
				"@for (item of items; track item.version) { <p></p> }",
				`The \`track\` expression is \`WritableSignal<number>\`: ${CONSTANT_KEY}`
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports the literal itself", () => {
			expect.assertions(1);

			const code = componentSource("template: `@for (item of items; track active && [item.id]) { <p></p> }`");
			const position = offsetPosition(code, code.indexOf("[item.id]"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 9 }]);
		});

		it("reports each literal of the key", () => {
			expect.assertions(1);

			expect(lintInline("@for (item of items; track active ? [item.id] : { id: 0 }) { <p></p> }")).toMatchObject([
				{ messageId: "newIdentity" },
				{ messageId: "newIdentity" }
			]);
		});

		it("reports the track of a nested @for", () => {
			expect.assertions(1);

			expect(
				lintInline("@for (item of items; track item.id) { @for (other of items; track [other.id]) {} }")
			).toMatchObject([{ messageId: "newIdentity" }]);
		});

		it("leaves a track of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(
				`/* eslint-disable ${ruleId} */`,
				componentSource("template: `@for (item of items; track [item.id]) { <p></p> }`")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports an unstable key where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ title }}</h1>", "", "@for (item of items; track [item.id]) {", "}");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 28, endColumn: 37, endLine: 3, line: 3, messageId: "newIdentity" }
			]);
		});

		it("accepts a template file whose keys are stable", () => {
			expect.assertions(1);

			expect(lintTemplate("@for (item of items; track item.id) { <p></p> }", "panel.html")).toStrictEqual([]);
		});

		it("accepts a template literal as a composite key", () => {
			expect.assertions(1);

			expect(lintTemplate("@for (item of items; track `${item.id}-${item.id}`) {}", "panel.html")).toStrictEqual(
				[]
			);
		});

		it("leaves a track that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				`<!-- eslint-disable-next-line ${ruleId} -->`,
				"@for (item of items; track [item.id]) {}",
				"@for (item of items; track [item.id]) {}"
			);

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once a new identity, which holds in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate("@for (item of items; track [item.id]) {}", "shared.html")).toMatchObject([
					{ messageId: "newIdentity" }
				]);
			});

			it("names the component in which the track is a function that is not called", () => {
				expect.assertions(1);

				expect(lintTemplate("@for (item of items; track key) {}", "shared.html")).toMatchObject([
					{
						message: `The \`track\` expression is \`(item: { id: number; }) => number\` in \`First\`: ${CONSTANT_KEY}`,
						messageId: "constantKeyInComponents"
					}
				]);
			});
		});
	});
});
