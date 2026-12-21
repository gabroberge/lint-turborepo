import { classSource } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { orderedLinkedSignalsRule } from "./ordered-linked-signals";
import { lint } from "./testing/lint";

const unsorted = {
	message: "Sort these linked signals alphabetically.",
	ruleId: "angular/ordered-linked-signals"
};

describe("ordered-linked-signals meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(orderedLinkedSignalsRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(orderedLinkedSignalsRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers an autofix", () => {
		expect.assertions(1);

		expect(orderedLinkedSignalsRule.meta?.fixable).toBe("code");
	});
});

describe("ordered-linked-signals", () => {
	it("accepts a sorted group", () => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly page = linkedSignal(() => 0);",
			"protected readonly selected = linkedSignal(() => this.items()[0]);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("sorts an unsorted group of both forms, with one report", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"protected readonly selected = linkedSignal(() => this.items()[0]);",
				"protected readonly page = linkedSignal({",
				"\tsource: () => this.filter(),",
				"\tcomputation: () => 0,",
				"});"
			)
		);

		expect(result.messages).toMatchObject([{ ...unsorted, column: 21, line: 2 }]);
		expect(result.output).toBe(
			classSource(
				"protected readonly page = linkedSignal({",
				"\tsource: () => this.filter(),",
				"\tcomputation: () => 0,",
				"});",
				"protected readonly selected = linkedSignal(() => this.items()[0]);"
			)
		);
	});

	it("sorts groups separated by blank lines and modifiers on their own, with one report each", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"protected readonly zoom = linkedSignal(() => 1);",
				"protected readonly page = linkedSignal(() => 0);",
				"",
				"protected readonly sort = linkedSignal(() => 'name');",
				"protected readonly filter = linkedSignal(() => '');",
				"private readonly tab = linkedSignal(() => 0);",
				"private readonly anchor = linkedSignal(() => '');"
			)
		);

		expect(result.messages).toMatchObject([unsorted, unsorted, unsorted]);
		expect(result.output).toBe(
			classSource(
				"protected readonly page = linkedSignal(() => 0);",
				"protected readonly zoom = linkedSignal(() => 1);",
				"",
				"protected readonly filter = linkedSignal(() => '');",
				"protected readonly sort = linkedSignal(() => 'name');",
				"private readonly anchor = linkedSignal(() => '');",
				"private readonly tab = linkedSignal(() => 0);"
			)
		);
	});

	it.each([
		["accessibility", "protected readonly zoom = linkedSignal(() => 1);", "readonly page = linkedSignal(() => 0);"],
		["readonly", "protected readonly zoom = linkedSignal(() => 1);", "protected page = linkedSignal(() => 0);"],
		[
			"static",
			"protected static readonly zoom = linkedSignal(() => 1);",
			"protected readonly page = linkedSignal(() => 0);"
		]
	])("starts a new group when %s changes", (_modifier, first, second) => {
		expect.assertions(1);

		expect(lint(classSource(first, second)).messages).toStrictEqual([]);
	});

	it("sorts generic and multiline linked signals with options and comments", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"// Kept when the options change.",
				"protected readonly selected = linkedSignal<Option[], Option>({",
				"\tsource: () => this.options(),",
				"\tcomputation: (options, previous) => previous?.value ?? options[0],",
				"}); // first option by default",
				"protected readonly page = linkedSignal(() => 0, { equal: samePage });"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly page = linkedSignal(() => 0, { equal: samePage });",
				"// Kept when the options change.",
				"protected readonly selected = linkedSignal<Option[], Option>({",
				"\tsource: () => this.options(),",
				"\tcomputation: (options, previous) => previous?.value ?? options[0],",
				"}); // first option by default"
			)
		);
	});

	it.each([
		["a signal()", "protected readonly items = signal<Item[]>([]);"],
		["a computed()", "protected readonly count = computed(() => this.items().length);"],
		["an input()", "readonly value = input('');"],
		["a method", "protected refresh(): void {}"]
	])("does not sort across %s", (_member, member) => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly zoom = linkedSignal(() => 1);",
			member,
			"protected readonly page = linkedSignal(() => 0);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it.each([
		["an access on the result", "protected readonly node = linkedSignal(() => 0).set;"],
		["a call through a namespace", "protected readonly sum = core.linkedSignal(() => 0);"]
	])("does not treat %s as a linked signal", (_case, member) => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly zoom = linkedSignal(() => 1);",
			member,
			"protected readonly page = linkedSignal(() => 0);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("fixes a group where sorting moves a linked signal before one its functions read, since they run on first read", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"protected readonly zone = linkedSignal(() => this.zones()[0]);",
				"protected readonly city = linkedSignal({",
				"\tsource: () => this.zone(),",
				"\tcomputation: (zone) => zone.cities[0],",
				"});"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly city = linkedSignal({",
				"\tsource: () => this.zone(),",
				"\tcomputation: (zone) => zone.cities[0],",
				"});",
				"protected readonly zone = linkedSignal(() => this.zones()[0]);"
			)
		);
	});

	it("reports without a fix when a source passed by reference would capture a later field", () => {
		expect.assertions(2);

		const code = classSource(
			"readonly zone = linkedSignal(() => 'north');",
			"readonly city = linkedSignal({ source: this.zone, computation: (zone) => `${zone} city` });"
		);
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it("reports without a fix when an option runs another linked signal's computation during initialization", () => {
		expect.assertions(2);

		const code = classSource(
			"readonly label = linkedSignal(() => `price ${this.zprice()}`);",
			"readonly zprice = linkedSignal(() => 10);",
			"readonly x = linkedSignal(() => 0, { debugName: this.label() });"
		);
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it.each([
		["an option reaches super", "protected readonly page = linkedSignal(() => 0, { equal: super.samePage });"],
		["the computation is not written inline", "protected readonly page = linkedSignal(this.firstPage);"]
	])("reports without a fix when %s", (_case, member) => {
		expect.assertions(2);

		const code = classSource("protected readonly zoom = linkedSignal(() => 1);", member);
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it("produces a fixed point", () => {
		expect.assertions(2);

		const fixed = lint(
			classSource(
				"protected readonly zoom = linkedSignal(() => 1); // default zoom",
				"// First page.",
				"protected readonly page = linkedSignal(() => 0);",
				"",
				"private readonly tab = linkedSignal(() => 0);",
				"private readonly anchor = linkedSignal(() => '');"
			)
		).output;
		const again = lint(fixed);

		expect(again.messages).toStrictEqual([]);
		expect(again.output).toBe(fixed);
	});
});
