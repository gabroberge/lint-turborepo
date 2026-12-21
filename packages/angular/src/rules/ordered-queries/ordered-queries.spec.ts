import { classSource } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { orderedQueriesRule } from "./ordered-queries";
import { lint } from "./testing/lint";

const unsorted = {
	message: "Sort these queries alphabetically.",
	ruleId: "angular/ordered-queries"
};

describe("ordered-queries meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(orderedQueriesRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(orderedQueriesRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers an autofix", () => {
		expect.assertions(1);

		expect(orderedQueriesRule.meta?.fixable).toBe("code");
	});
});

describe("ordered-queries", () => {
	it("accepts a sorted group", () => {
		expect.assertions(1);

		const code = classSource(
			"private readonly input = viewChild.required<ElementRef>('input');",
			"private readonly items = contentChildren(ItemDirective);",
			"private readonly menu = viewChild(MatMenu);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("sorts view and content queries together, with one report", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"private readonly tabs = viewChildren(TabComponent);",
				"private readonly header = contentChild(HeaderDirective);",
				"private readonly panel = viewChild.required(PanelComponent);",
				"private readonly actions = contentChildren(ActionDirective, { descendants: true });"
			)
		);

		expect(result.messages).toMatchObject([{ ...unsorted, column: 19, line: 2 }]);
		expect(result.output).toBe(
			classSource(
				"private readonly actions = contentChildren(ActionDirective, { descendants: true });",
				"private readonly header = contentChild(HeaderDirective);",
				"private readonly panel = viewChild.required(PanelComponent);",
				"private readonly tabs = viewChildren(TabComponent);"
			)
		);
	});

	it("sorts groups separated by blank lines and modifiers on their own, with one report each", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"private readonly tabs = viewChildren(TabComponent);",
				"private readonly header = contentChild(HeaderDirective);",
				"",
				"private readonly panel = viewChild(PanelComponent);",
				"private readonly footer = viewChild(FooterComponent);",
				"protected readonly menu = viewChild(MatMenu);",
				"protected readonly input = viewChild<ElementRef>('input');"
			)
		);

		expect(result.messages).toMatchObject([unsorted, unsorted, unsorted]);
		expect(result.output).toBe(
			classSource(
				"private readonly header = contentChild(HeaderDirective);",
				"private readonly tabs = viewChildren(TabComponent);",
				"",
				"private readonly footer = viewChild(FooterComponent);",
				"private readonly panel = viewChild(PanelComponent);",
				"protected readonly input = viewChild<ElementRef>('input');",
				"protected readonly menu = viewChild(MatMenu);"
			)
		);
	});

	it.each([
		[
			"accessibility",
			"private readonly tabs = viewChildren(Tab);",
			"protected readonly header = contentChild(Header);"
		],
		["readonly", "private readonly tabs = viewChildren(Tab);", "private header = contentChild(Header);"],
		[
			"static",
			"private static readonly tabs = viewChildren(Tab);",
			"private readonly header = contentChild(Header);"
		]
	])("starts a new group when %s changes", (_modifier, first, second) => {
		expect.assertions(1);

		expect(lint(classSource(first, second)).messages).toStrictEqual([]);
	});

	it("sorts multiline queries with options and comments", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"// Every tab, including nested ones.",
				"private readonly tabs = viewChildren(TabComponent, {",
				"\tread: ElementRef,",
				"}); // read as elements",
				"private readonly header = contentChild(HeaderDirective);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"private readonly header = contentChild(HeaderDirective);",
				"// Every tab, including nested ones.",
				"private readonly tabs = viewChildren(TabComponent, {",
				"\tread: ElementRef,",
				"}); // read as elements"
			)
		);
	});

	it.each([
		["an input()", "readonly value = input('');"],
		["an output()", "protected readonly closed = output();"],
		["an injection", "private readonly router = inject(Router);"],
		["a method", "protected focus(): void {}"]
	])("does not sort across %s", (_member, member) => {
		expect.assertions(1);

		const code = classSource(
			"private readonly tabs = viewChildren(TabComponent);",
			member,
			"private readonly header = contentChild(HeaderDirective);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it.each([
		["an access on the result", "private readonly name = viewChild(Tab).name;"],
		["a required form of a list query", "private readonly all = viewChildren.required(Tab);"],
		["a call through a namespace", "private readonly menu = core.viewChild(MatMenu);"]
	])("does not treat %s as a query", (_case, member) => {
		expect.assertions(1);

		const code = classSource(
			"private readonly tabs = viewChildren(TabComponent);",
			member,
			"private readonly header = contentChild(HeaderDirective);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("reports without a fix when sorting would initialize a query before one it reads", () => {
		expect.assertions(2);

		const code = classSource(
			"private readonly template = viewChild.required(TemplateRef);",
			"private readonly outlet = viewChild(Outlet, { read: this.template });"
		);
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it("produces a fixed point", () => {
		expect.assertions(2);

		const fixed = lint(
			classSource(
				"private readonly tabs = viewChildren(TabComponent); // all tabs",
				"// Projected header.",
				"private readonly header = contentChild(HeaderDirective);",
				"",
				"protected readonly menu = viewChild(MatMenu);",
				"protected readonly input = viewChild<ElementRef>('input');"
			)
		).output;
		const again = lint(fixed);

		expect(again.messages).toStrictEqual([]);
		expect(again.output).toBe(fixed);
	});
});
