import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noMissingDirectiveImportsRule } from "./no-missing-directive-imports";
import { componentSource } from "./testing/component-source";
import { fixtureProject } from "./testing/fixture-project";

const ruleId = "angular/no-missing-directive-imports";

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noMissingDirectiveImportsRule, code, `${fixtureProject}/component.ts`);
}

/** Lint the component of the fixture project with `imports` and `template` inline. */
function lintInline(imports: string, template: string): Linter.LintMessage[] {
	return lint(componentSource(`imports: [${imports}],\n\ttemplate: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noMissingDirectiveImportsRule, code, `${fixtureProject}/${name}`);
}

describe("no-missing-directive-imports meta", () => {
	it("warns by default", () => {
		expect.assertions(1);

		expect(noMissingDirectiveImportsRule.defaultSeverity).toBe("warn");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noMissingDirectiveImportsRule.meta?.docs?.recommended).toBe(false);
	});

	it("takes no option", () => {
		expect.assertions(1);

		expect(noMissingDirectiveImportsRule.meta?.schema).toStrictEqual([]);
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-missing-directive-imports", { timeout: 30_000 }, () => {
	describe("imported directives", () => {
		it.each([
			["a directive the component imports", "Tip", "<button appTip>Help</button>"],
			["a directive of a package the component imports", "RouterLink", '<a routerLink="/orders">Orders</a>'],
			["a directive of an NgModule the component imports", "HintModule", "<p appHint></p>"],
			["a directive another applies as a host directive", "Host", "<p appHost appTip></p>"],
			["an attribute a component of the element reads as an input", "Card", '<app-card appTip="text" />'],
			["an attribute a directive of the element requires", "Tooltip", "<p appTooltip></p>"],
			["a directive that every validator needs", "FormsModule", "<input required ngModel>"]
		])("accepts %s", (_name, imports, template) => {
			expect.assertions(1);

			expect(lintInline(imports, template)).toStrictEqual([]);
		});

		it("accepts a directive the component imports for a @defer block", () => {
			expect.assertions(1);

			const code = lines(
				'import { Component } from "@angular/core";',
				"",
				'import { Tip } from "./directives";',
				"",
				"@Component({",
				"	deferredImports: { tips: [Tip] },",
				'	selector: "app-root",',
				"	template: `@defer (name tips) { <p appTip></p> }`",
				"})",
				"export class AppComponent {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("attributes no directive is missing for", () => {
		it.each([
			["a form, which NgForm matches by its element only", "<form></form>"],
			["a standard attribute that validators require with ngModel", "<input required>"],
			["an attribute that matches no selector", "<p appUnknown></p>"],
			["a data attribute", "<p data-app-tip></p>"],
			["a bound attribute, which Angular reports", `<p [appHighlight]="'yellow'"></p>`],
			["a structural directive, which Angular reports", "<p *appTip></p>"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline("", template)).toStrictEqual([]);
		});

		it.each([
			["CUSTOM_ELEMENTS_SCHEMA", "CUSTOM_ELEMENTS_SCHEMA"],
			["NO_ERRORS_SCHEMA", "NO_ERRORS_SCHEMA"]
		])("accepts the template of a component with %s", (_name, schema) => {
			expect.assertions(1);

			const code = lines(
				`import { Component, ${schema} } from "@angular/core";`,
				"",
				"@Component({",
				`	schemas: [${schema}],`,
				'	selector: "app-root",',
				"	template: `<button appTip>Help</button>`",
				"})",
				"export class AppComponent {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("missing imports", () => {
		it.each([
			[
				"a project directive",
				"<button appTip>Help</button>",
				"`Tip` matches the attribute `appTip`, but the component does not import it: the attribute stays a plain HTML attribute and the directive never runs. Add `Tip` to the component's `imports`."
			],
			[
				"a directive of a package",
				'<a routerLink="/orders">Orders</a>',
				"`RouterLink` matches the attribute `routerLink`, but the component does not import it: the attribute stays a plain HTML attribute and the directive never runs. Add `RouterLink` to the component's `imports`."
			],
			[
				"a directive of an NgModule",
				"<p appHint></p>",
				"`Hint` matches the attribute `appHint`, but the component does not import it: the attribute stays a plain HTML attribute and the directive never runs. Add `HintModule` to the component's `imports`."
			],
			[
				"a component matched by an attribute",
				"<p appBadge></p>",
				"`Badge` matches the attribute `appBadge`, but the component does not import it: the attribute stays a plain HTML attribute and the directive never runs. Add `Badge` to the component's `imports`."
			],
			[
				"a directive whose input the attribute sets",
				'<p appHighlight="yellow"></p>',
				"`Highlight` matches the attribute `appHighlight`, but the component does not import it: the attribute stays a plain HTML attribute and the directive never runs. Add `Highlight` to the component's `imports`."
			],
			[
				"the directives of a form control and its validator",
				"<input required ngModel>",
				"`DefaultValueAccessor`, `NgControlStatus`, `NgModel` and `RequiredValidator` match the attribute `ngModel`, but the component does not import them: the attribute stays a plain HTML attribute and the directives never run. Add `FormsModule` to the component's `imports`."
			],
			[
				"the directives that share a selector",
				"<p appTooltip></p>",
				"`Tooltip` and `TooltipAnchor` match the attribute `appTooltip`, but the component does not import them: the attribute stays a plain HTML attribute and the directives never run. Add `Tooltip` and `TooltipAnchor` to the component's `imports`."
			]
		])("reports %s", (_name, template, message) => {
			expect.assertions(1);

			expect(lintInline("", template)).toMatchObject([{ message, ruleId }]);
		});

		it("reports the name of the attribute", () => {
			expect.assertions(1);

			const code = componentSource('imports: [],\n\ttemplate: `<a routerLink="/orders">Orders</a>`');
			const position = offsetPosition(code, code.indexOf("routerLink"));

			expect(lint(code).messages).toMatchObject([{ ...position, endColumn: position.column + 10 }]);
		});

		it("leaves an attribute of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(
				`/* eslint-disable ${ruleId} */`,
				componentSource("imports: [],\n\ttemplate: `<p appTip></p>`")
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports an attribute where the template file writes it", () => {
			expect.assertions(1);

			const code = lines("<h1>Panel</h1>", "", "\t<button appTip>Help</button>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ column: 10, endColumn: 16, endLine: 3, line: 3, messageId: "missingImport" }
			]);
		});

		it("accepts a template file without such attributes", () => {
			expect.assertions(1);

			expect(lintTemplate("<button>Help</button>", "panel.html")).toStrictEqual([]);
		});

		it("leaves an attribute that an HTML comment of the template file disables", () => {
			expect.assertions(1);

			const code = lines(`<!-- eslint-disable-next-line ${ruleId} -->`, "<p appTip></p>", "<p appTip></p>");

			expect(lintTemplate(code, "panel.html")).toMatchObject([{ line: 3 }]);
		});

		describe("shared by several components", () => {
			it("reports once an attribute whose directive none of them imports", () => {
				expect.assertions(1);

				expect(lintTemplate("<p appHighlight></p>", "shared.html")).toMatchObject([
					{ messageId: "missingImport" }
				]);
			});

			it("names the components that do not import the directive, when the others do", () => {
				expect.assertions(1);

				expect(lintTemplate("<p appTip></p>", "shared.html")).toMatchObject([
					{
						message:
							"`Tip` matches the attribute `appTip`, but it is not imported in `Second`: there the attribute stays a plain HTML attribute and the directive never runs. Add `Tip` to the `imports` of `Second`.",
						messageId: "missingImportInComponents"
					}
				]);
			});
		});
	});
});
