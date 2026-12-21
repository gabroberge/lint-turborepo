import { classSource } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { orderedInputsRule } from "./ordered-inputs";
import { lint } from "./testing/lint";

const unsorted = {
	message: "Sort these inputs alphabetically.",
	ruleId: "angular/ordered-inputs"
};

describe("ordered-inputs meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(orderedInputsRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(orderedInputsRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers an autofix", () => {
		expect.assertions(1);

		expect(orderedInputsRule.meta?.fixable).toBe("code");
	});
});

describe("ordered-inputs", () => {
	it("accepts a sorted group", () => {
		expect.assertions(1);

		const code = classSource(
			"readonly disabled = input(false);",
			"readonly label = input.required<string>();",
			"readonly value = model<string>();"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("sorts inputs and models together, with one report", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"readonly value = model<string>();",
				"readonly label = input.required<string>();",
				"readonly checked = model.required<boolean>();",
				"readonly disabled = input(false);"
			)
		);

		expect(result.messages).toMatchObject([{ ...unsorted, column: 11, line: 2 }]);
		expect(result.output).toBe(
			classSource(
				"readonly checked = model.required<boolean>();",
				"readonly disabled = input(false);",
				"readonly label = input.required<string>();",
				"readonly value = model<string>();"
			)
		);
	});

	it("sorts groups separated by blank lines and modifiers on their own, with one report each", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"readonly size = input<Size>('md');",
				"readonly color = input<Color>('primary');",
				"",
				"readonly value = model(0);",
				"readonly max = input(100);",
				"protected readonly label = input('');",
				"protected readonly hint = input('');"
			)
		);

		expect(result.messages).toMatchObject([unsorted, unsorted, unsorted]);
		expect(result.output).toBe(
			classSource(
				"readonly color = input<Color>('primary');",
				"readonly size = input<Size>('md');",
				"",
				"readonly max = input(100);",
				"readonly value = model(0);",
				"protected readonly hint = input('');",
				"protected readonly label = input('');"
			)
		);
	});

	it.each([
		["accessibility", "readonly size = input('md');", "protected readonly color = input('primary');"],
		["readonly", "readonly size = input('md');", "color = input('primary');"],
		["static", "static readonly size = input('md');", "readonly color = input('primary');"]
	])("starts a new group when %s changes", (_modifier, first, second) => {
		expect.assertions(1);

		expect(lint(classSource(first, second)).messages).toStrictEqual([]);
	});

	it("never sorts across a blank line", () => {
		expect.assertions(1);

		expect(
			lint(classSource("readonly size = input('md');", "", "readonly color = input('primary');")).messages
		).toStrictEqual([]);
	});

	it("sorts multiline calls with options", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"readonly size = input<number, string | number>(0, {",
				"\talias: 'width',",
				"\ttransform: numberAttribute,",
				"});",
				"readonly disabled = input(false, { transform: booleanAttribute });"
			)
		);

		expect(result.output).toBe(
			classSource(
				"readonly disabled = input(false, { transform: booleanAttribute });",
				"readonly size = input<number, string | number>(0, {",
				"\talias: 'width',",
				"\ttransform: numberAttribute,",
				"});"
			)
		);
	});

	it("moves the comments above an input and at the end of its line with it", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"/** Shown above the field. */",
				"readonly label = input(''); // required by the design system",
				"// Disables every control.",
				"readonly disabled = input(false);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"// Disables every control.",
				"readonly disabled = input(false);",
				"/** Shown above the field. */",
				"readonly label = input(''); // required by the design system"
			)
		);
	});

	it.each([
		["an output()", "readonly changed = output<string>();"],
		["an injection", "private readonly router = inject(Router);"],
		["an ordinary field", "readonly count = 0;"],
		["an @Input() field", "@Input() legacy = '';"],
		["a method", "protected save(): void {}"]
	])("does not sort across %s", (_member, member) => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"readonly size = input('md');",
				"readonly color = input('primary');",
				member,
				"readonly value = model(0);",
				"readonly max = input(100);"
			)
		);

		expect(result.messages).toMatchObject([unsorted, unsorted]);
		expect(result.output).toBe(
			classSource(
				"readonly color = input('primary');",
				"readonly size = input('md');",
				member,
				"readonly max = input(100);",
				"readonly value = model(0);"
			)
		);
	});

	it.each([
		["an access on the result", "readonly length = input('').length;"],
		["another member of input", "readonly value = input.optional('');"],
		["a call through a namespace", "readonly value = core.input('');"],
		["a computed key", "readonly [key] = input('');"]
	])("does not treat %s as an input", (_case, member) => {
		expect.assertions(1);

		const code = classSource("readonly size = input('md');", member, "readonly color = input('primary');");

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("reports without a fix when sorting would initialize an input before one it reads", () => {
		expect.assertions(2);

		const code = classSource("readonly min = input(0);", "readonly initial = model(this.min());");
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it("produces a fixed point", () => {
		expect.assertions(2);

		const fixed = lint(
			classSource(
				"// Size",
				"readonly size = input('md'); // in rem",
				"readonly color = input('primary');",
				"",
				"readonly value = model(0);",
				"readonly max = input(100);"
			)
		).output;
		const again = lint(fixed);

		expect(again.messages).toStrictEqual([]);
		expect(again.output).toBe(fixed);
	});
});
