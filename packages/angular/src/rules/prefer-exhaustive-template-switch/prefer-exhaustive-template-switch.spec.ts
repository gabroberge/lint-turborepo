import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { preferExhaustiveTemplateSwitchRule } from "./prefer-exhaustive-template-switch";
import { componentSource } from "./testing/component-source";
import { fixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/prefer-exhaustive-template-switch";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(preferExhaustiveTemplateSwitchRule, code, `${fixtureDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(preferExhaustiveTemplateSwitchRule, code, `${fixtureDir}/${name}`);
}

describe("prefer-exhaustive-template-switch meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(preferExhaustiveTemplateSwitchRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(preferExhaustiveTemplateSwitchRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(preferExhaustiveTemplateSwitchRule.meta?.schema).toStrictEqual([]);
	});

	it("is a suggestion", () => {
		expect.assertions(1);

		expect(preferExhaustiveTemplateSwitchRule.meta?.type).toBe("suggestion");
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("prefer-exhaustive-template-switch", { timeout: 30_000 }, () => {
	describe("switches that are not reported", () => {
		it.each([
			[
				"a case for each member of a signal",
				'@switch (status()) { @case ("idle") {} @case ("loading") {} @case ("done") {} }'
			],
			["a default for the rest", '@switch (status()) { @case ("idle") {} @default {} }'],
			["a default that is never", '@switch (status()) { @case ("idle") {} @default never; }'],
			["a default only", "@switch (status()) { @default {} }"],
			[
				"a case for each member of an enum",
				"@switch (color) { @case (Color.Red) {} @case (Color.Green) {} @case (Color.Blue) {} }"
			],
			[
				"a case for each member of a numeric enum written as numbers",
				"@switch (level) { @case (0) {} @case (1) {} @case (undefined) {} }"
			],
			["a case for each member of a const enum", "@switch (mode) { @case (Mode.On) {} @case (Mode.Off) {} }"],
			["a case for true and false", "@switch (open()) { @case (true) {} @case (false) {} }"],
			[
				"a case for each of the values of a nullable union",
				'@switch (maybeStatus()) { @case ("idle") {} @case ("loading") {} @case ("done") {} @case (null) {} }'
			],
			["a case for each number of a union", "@switch (choice) { @case (1) {} @case (2) {} @case (3) {} }"],
			[
				"cases that share a block",
				'@switch (status()) { @case ("idle") @case ("loading") {} @case ("done") {} }'
			],
			["a string", '@switch (title) { @case ("a") {} }'],
			["a number", "@switch (total) { @case (1) {} }"],
			["an object", "@switch (words) { @case (words) {} }"],
			["a value Angular types as any", '@switch (anything) { @case ("a") {} }'],
			["an unknown value", '@switch (mystery) { @case ("a") {} }'],
			["a type parameter", '@switch (generic) { @case ("a") {} }'],
			["a case that is a string variable", '@switch (status()) { @case ("idle") {} @case (title) {} }'],
			["a case that is a union of literals", "@switch (status()) { @case (fallback) {} }"],
			["a case that is a boolean", "@switch (status()) { @case (open()) {} }"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("switches that miss a value", () => {
		it.each([
			[
				"a signal of a union",
				'@switch (status()) { @case ("idle") {} @case ("loading") {} }',
				'The `@switch` on `Status` has no `@case` for `"done"`: add a `@case` for each, or a `@default` for the rest.'
			],
			[
				"an enum",
				"@switch (color) { @case (Color.Red) {} }",
				"The `@switch` on `Color` has no `@case` for `Color.Green`, `Color.Blue`: add a `@case` for each, or a `@default` for the rest."
			],
			[
				"a numeric enum with undefined",
				"@switch (level) { @case (Level.Low) {} }",
				"The `@switch` on `Level | undefined` has no `@case` for `undefined`, `Level.High`: add a `@case` for each, or a `@default` for the rest."
			],
			[
				"a numeric enum whose members are cases written as numbers",
				"@switch (level) { @case (0) {} @case (undefined) {} }",
				"The `@switch` on `Level | undefined` has no `@case` for `Level.High`: add a `@case` for each, or a `@default` for the rest."
			],
			[
				"a const enum",
				"@switch (mode) { @case (Mode.On) {} }",
				"The `@switch` on `Mode` has no `@case` for `Mode.Off`: add a `@case` for each, or a `@default` for the rest."
			],
			[
				"a boolean signal",
				"@switch (open()) { @case (true) {} }",
				"The `@switch` on `boolean` has no `@case` for `false`: add a `@case` for each, or a `@default` for the rest."
			],
			[
				"a nullable union",
				'@switch (maybeStatus()) { @case ("idle") {} @case ("loading") {} @case ("done") {} }',
				"The `@switch` on `Status | null` has no `@case` for `null`: add a `@case` for each, or a `@default` for the rest."
			],
			[
				"a nullable boolean",
				"@switch (flag) { @case (true) {} @case (false) {} }",
				"The `@switch` on `boolean | null` has no `@case` for `null`: add a `@case` for each, or a `@default` for the rest."
			],
			[
				"a switch with no case",
				"@switch (choice) {}",
				"The `@switch` on `1 | 2 | 3` has no `@case` for `1`, `2`, `3`: add a `@case` for each, or a `@default` for the rest."
			],
			[
				"a union of two enums",
				"@switch (either) { @case (Color.Red) {} }",
				'The `@switch` on `Status | Color` has no `@case` for `"idle"`, `"loading"`, `"done"`, `Color.Green`, `Color.Blue`: add a `@case` for each, or a `@default` for the rest.'
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message, messageId: "unhandled", ruleId }]);
		});

		it("counts each case of a block they share", () => {
			expect.assertions(1);

			expect(lintInline('@switch (status()) { @case ("idle") @case ("loading") {} }')).toMatchObject([
				{
					message:
						'The `@switch` on `Status` has no `@case` for `"done"`: add a `@case` for each, or a `@default` for the rest.'
				}
			]);
		});

		it("caps the members at a readable number", () => {
			expect.assertions(1);

			expect(lintInline("@switch (huge) {}")).toMatchObject([
				{
					message:
						"The `@switch` on `1 | 2 | 3 | 4 | 5 | 6 | 7 | 8` has no `@case` for `1`, `2`, `3`, `4`, `5` and 3 more: add a `@case` for each, or a `@default` for the rest."
				}
			]);
		});

		it("reports from the start to the end of the expression", () => {
			expect.assertions(1);

			const code = componentSource('template: `@switch (status()) { @case ("idle") {} }`');
			const start = offsetPosition(code, code.indexOf("status()) {"));
			const end = offsetPosition(code, code.indexOf("status()) {") + "status()".length);

			expect(lint(code).messages).toMatchObject([
				{ column: start.column, endColumn: end.column, endLine: end.line, line: start.line }
			]);
		});

		it("reports a switch nested in one that has a default", () => {
			expect.assertions(1);

			const template =
				"@switch (color) { @case (Color.Red) { @switch (mode) { @case (Mode.On) {} } } @default {} }";

			expect(lintInline(template)).toMatchObject([
				{
					message:
						"The `@switch` on `Mode` has no `@case` for `Mode.Off`: add a `@case` for each, or a `@default` for the rest."
				}
			]);
		});

		it("reports a switch of an element", () => {
			expect.assertions(1);

			expect(lintInline("<div>@switch (mode) { @case (Mode.On) {} }</div>")).toMatchObject([
				{ messageId: "unhandled" }
			]);
		});

		it("leaves a switch that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(
				`/* eslint-disable ${ruleId} */`,
				componentSource("template: `@switch (mode) { @case (Mode.On) {} }`")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a switch where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>{{ status }}</h1>", "", "@switch (status) {", '\t@case ("idle") {', "\t}", "}");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 10, endColumn: 16, endLine: 3, line: 3, messageId: "unhandled" }
			]);
		});

		it("accepts a template file whose switches handle each value", () => {
			expect.assertions(1);

			const code = '@switch (status) { @case ("idle") {} @case ("loading") {} @case ("done") {} }';

			expect(lintTemplate(code, "panel.html")).toStrictEqual([]);
		});

		it("leaves a switch that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(
				`<!-- eslint-disable-next-line ${ruleId} -->`,
				"@switch (status) { }",
				"@switch (status) { }"
			);

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("names the components in which a value is missed, when it is not in each", () => {
				expect.assertions(1);

				expect(
					lintTemplate(lines('@switch (status) { @case ("idle") {} @case ("done") {} }'), "shared.html")
				).toMatchObject([
					{
						message:
							'The `@switch` on `"idle" | "done" | "loading"` has no `@case` for `"loading"` in `Second`: add a `@case` for each, or a `@default` for the rest.',
						messageId: "unhandledInComponents"
					}
				]);
			});

			it("reports once a switch that misses a value in each of them", () => {
				expect.assertions(1);

				expect(lintTemplate('@switch (status) { @case ("idle") {} }', "shared.html")).toMatchObject([
					{ messageId: "unhandled" }
				]);
			});
		});
	});
});
