import { classSource } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { orderedOutputsRule } from "./ordered-outputs";
import { lint } from "./testing/lint";

const unsorted = {
	message: "Sort these outputs alphabetically.",
	ruleId: "angular/ordered-outputs"
};

describe("ordered-outputs meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(orderedOutputsRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(orderedOutputsRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers an autofix", () => {
		expect.assertions(1);

		expect(orderedOutputsRule.meta?.fixable).toBe("code");
	});
});

describe("ordered-outputs", () => {
	it("accepts a sorted group", () => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly closed = output<void>();",
			"protected readonly opened = output<void>();",
			"protected readonly selected = output<string>();"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("sorts output() and outputFromObservable() together, with one report", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"protected readonly selected = output<string>();",
				"protected readonly changed = outputFromObservable(this.changes$);",
				"protected readonly closed = output<void>();"
			)
		);

		expect(result.messages).toMatchObject([{ ...unsorted, column: 21, line: 2 }]);
		expect(result.output).toBe(
			classSource(
				"protected readonly changed = outputFromObservable(this.changes$);",
				"protected readonly closed = output<void>();",
				"protected readonly selected = output<string>();"
			)
		);
	});

	it("sorts groups separated by blank lines and modifiers on their own, with one report each", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"protected readonly opened = output<void>();",
				"protected readonly closed = output<void>();",
				"",
				"protected readonly selected = output<string>();",
				"protected readonly cleared = output<void>();",
				"readonly focused = output<void>();",
				"readonly blurred = output<void>();"
			)
		);

		expect(result.messages).toMatchObject([unsorted, unsorted, unsorted]);
		expect(result.output).toBe(
			classSource(
				"protected readonly closed = output<void>();",
				"protected readonly opened = output<void>();",
				"",
				"protected readonly cleared = output<void>();",
				"protected readonly selected = output<string>();",
				"readonly blurred = output<void>();",
				"readonly focused = output<void>();"
			)
		);
	});

	it.each([
		["accessibility", "protected readonly opened = output();", "readonly closed = output();"],
		["readonly", "protected readonly opened = output();", "protected closed = output();"],
		["static", "protected static readonly opened = output();", "protected readonly closed = output();"]
	])("starts a new group when %s changes", (_modifier, first, second) => {
		expect.assertions(1);

		expect(lint(classSource(first, second)).messages).toStrictEqual([]);
	});

	it("sorts outputs with options and comments", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"// Emits the chosen value.",
				"protected readonly selected = output<string>({ alias: 'select' }); // public name differs",
				"protected readonly closed = output<void>();"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly closed = output<void>();",
				"// Emits the chosen value.",
				"protected readonly selected = output<string>({ alias: 'select' }); // public name differs"
			)
		);
	});

	it.each([
		["an input()", "readonly value = input('');"],
		["a model()", "readonly value = model('');"],
		["an injection", "private readonly router = inject(Router);"],
		["a method", "protected close(): void {}"]
	])("does not sort across %s", (_member, member) => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly opened = output();",
			member,
			"protected readonly closed = output();"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it.each([
		["an access on the result", "protected readonly ref = output().destroyRef;"],
		["a call through a namespace", "protected readonly changed = core.output();"]
	])("does not treat %s as an output", (_case, member) => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly opened = output();",
			member,
			"protected readonly closed = output();"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("reports without a fix when sorting would initialize an output before one it reads", () => {
		expect.assertions(2);

		const code = classSource(
			"protected readonly selected = output<string>();",
			"protected readonly changed = outputFromObservable(outputToObservable(this.selected));"
		);
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it("produces a fixed point", () => {
		expect.assertions(2);

		const fixed = lint(
			classSource(
				"protected readonly selected = output<string>(); // value",
				"protected readonly closed = output<void>();",
				"",
				"readonly focused = output<void>();",
				"readonly blurred = output<void>();"
			)
		).output;
		const again = lint(fixed);

		expect(again.messages).toStrictEqual([]);
		expect(again.output).toBe(fixed);
	});
});
