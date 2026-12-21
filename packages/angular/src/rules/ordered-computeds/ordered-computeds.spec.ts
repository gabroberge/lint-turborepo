import { classSource } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { orderedComputedsRule } from "./ordered-computeds";
import { lint } from "./testing/lint";

const unsorted = {
	message: "Sort these computeds alphabetically.",
	ruleId: "angular/ordered-computeds"
};

describe("ordered-computeds meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(orderedComputedsRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(orderedComputedsRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers an autofix", () => {
		expect.assertions(1);

		expect(orderedComputedsRule.meta?.fixable).toBe("code");
	});
});

describe("ordered-computeds", () => {
	it("accepts a sorted group", () => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly count = computed(() => this.items().length);",
			"protected readonly empty = computed(() => this.items().length === 0);",
			"protected readonly total = computed(() => sum(this.items()));"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("sorts an unsorted group, with one report", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"protected readonly total = computed(() => sum(this.items()));",
				"protected readonly count = computed(() => this.items().length);",
				"protected readonly empty = computed(() => this.items().length === 0);"
			)
		);

		expect(result.messages).toMatchObject([{ ...unsorted, column: 21, line: 2 }]);
		expect(result.output).toBe(
			classSource(
				"protected readonly count = computed(() => this.items().length);",
				"protected readonly empty = computed(() => this.items().length === 0);",
				"protected readonly total = computed(() => sum(this.items()));"
			)
		);
	});

	it("sorts groups separated by blank lines and modifiers on their own, with one report each", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"protected readonly total = computed(() => 0);",
				"protected readonly count = computed(() => 0);",
				"",
				"protected readonly valid = computed(() => true);",
				"protected readonly dirty = computed(() => false);",
				"private readonly label = computed(() => '');",
				"private readonly hint = computed(() => '');"
			)
		);

		expect(result.messages).toMatchObject([unsorted, unsorted, unsorted]);
		expect(result.output).toBe(
			classSource(
				"protected readonly count = computed(() => 0);",
				"protected readonly total = computed(() => 0);",
				"",
				"protected readonly dirty = computed(() => false);",
				"protected readonly valid = computed(() => true);",
				"private readonly hint = computed(() => '');",
				"private readonly label = computed(() => '');"
			)
		);
	});

	it.each([
		["accessibility", "protected readonly total = computed(() => 0);", "readonly count = computed(() => 0);"],
		["readonly", "protected readonly total = computed(() => 0);", "protected count = computed(() => 0);"],
		[
			"static",
			"protected static readonly total = computed(() => 0);",
			"protected readonly count = computed(() => 0);"
		]
	])("starts a new group when %s changes", (_modifier, first, second) => {
		expect.assertions(1);

		expect(lint(classSource(first, second)).messages).toStrictEqual([]);
	});

	it("sorts generic and multiline computeds with options and comments", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"// Shown in the header.",
				"protected readonly title = computed<string>(",
				"\t() => this.user().name,",
				"\t{ equal: sameText },",
				"); // trimmed by the template",
				"protected readonly avatar = computed(() => this.user().avatar);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly avatar = computed(() => this.user().avatar);",
				"// Shown in the header.",
				"protected readonly title = computed<string>(",
				"\t() => this.user().name,",
				"\t{ equal: sameText },",
				"); // trimmed by the template"
			)
		);
	});

	it.each([
		["a signal()", "protected readonly items = signal<Item[]>([]);"],
		["a linkedSignal()", "protected readonly selected = linkedSignal(() => this.items()[0]);"],
		["an input()", "readonly value = input('');"],
		["a method", "protected refresh(): void {}"]
	])("does not sort across %s", (_member, member) => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly total = computed(() => 0);",
			member,
			"protected readonly count = computed(() => 0);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it.each([
		["an access on the result", "protected readonly node = computed(() => 0).toString;"],
		["a call through a namespace", "protected readonly sum = core.computed(() => 0);"]
	])("does not treat %s as a computed", (_case, member) => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly total = computed(() => 0);",
			member,
			"protected readonly count = computed(() => 0);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("fixes a group whose callbacks read each other in an order the sort keeps", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"protected readonly subtotal = computed(() => sum(this.items()));",
				"protected readonly total = computed(() => this.subtotal() * 1.15);",
				"protected readonly discount = computed(() => this.coupon()?.amount ?? 0);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly discount = computed(() => this.coupon()?.amount ?? 0);",
				"protected readonly subtotal = computed(() => sum(this.items()));",
				"protected readonly total = computed(() => this.subtotal() * 1.15);"
			)
		);
	});

	it("fixes a group where sorting moves a computed before one its callback reads, since callbacks run on first read", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"protected readonly valid = computed(() => this.errors().length === 0);",
				"protected readonly canSubmit = computed(() => this.valid() && !this.pending());"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly canSubmit = computed(() => this.valid() && !this.pending());",
				"protected readonly valid = computed(() => this.errors().length === 0);"
			)
		);
	});

	it("reports without a fix when an option runs another computed's callback during initialization", () => {
		expect.assertions(2);

		const code = classSource(
			"readonly label = computed(() => `price ${this.zprice()}`);",
			"readonly zprice = computed(() => 10);",
			"readonly x = computed(() => 0, { debugName: this.label() });"
		);
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it.each([
		["an option reads the instance", "protected readonly count = computed(() => 0, { equal: this.sameCount });"],
		["an option reaches super", "protected readonly count = computed(() => 0, { equal: super.sameCount });"],
		["the callback is not written inline", "protected readonly count = computed(this.countItems);"]
	])("reports without a fix when %s", (_case, member) => {
		expect.assertions(2);

		const code = classSource("protected readonly total = computed(() => 0);", member);
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it("produces a fixed point", () => {
		expect.assertions(2);

		const fixed = lint(
			classSource(
				"protected readonly total = computed(() => sum(this.items())); // all lines",
				"// Number of lines.",
				"protected readonly count = computed(() => this.items().length);",
				"",
				"private readonly label = computed(() => '');",
				"private readonly hint = computed(() => '');"
			)
		).output;
		const again = lint(fixed);

		expect(again.messages).toStrictEqual([]);
		expect(again.output).toBe(fixed);
	});
});
