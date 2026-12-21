import { classSource } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { orderedSignalsRule } from "./ordered-signals";
import { lint } from "./testing/lint";

const unsorted = {
	message: "Sort these signals alphabetically.",
	ruleId: "angular/ordered-signals"
};

describe("ordered-signals meta", () => {
	it("errors by default", () => {
		expect.assertions(1);

		expect(orderedSignalsRule.defaultSeverity).toBe("error");
	});

	it("is recommended", () => {
		expect.assertions(1);

		expect(orderedSignalsRule.meta?.docs?.recommended).toBe(true);
	});

	it("offers an autofix", () => {
		expect.assertions(1);

		expect(orderedSignalsRule.meta?.fixable).toBe("code");
	});
});

describe("ordered-signals", () => {
	it("accepts a sorted group", () => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly filter = signal('');",
			"protected readonly page = signal(0);",
			"protected readonly zoom = signal(1);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("sorts independent signals, with one report", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"protected readonly zoom = signal(1);",
				"protected readonly filter = signal('');",
				"protected readonly page = signal(0);"
			)
		);

		expect(result.messages).toMatchObject([{ ...unsorted, column: 21, line: 2 }]);
		expect(result.output).toBe(
			classSource(
				"protected readonly filter = signal('');",
				"protected readonly page = signal(0);",
				"protected readonly zoom = signal(1);"
			)
		);
	});

	it("keeps a compatible dependency in the same group", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"protected readonly zoom = signal(1);",
				"protected readonly base = signal(100);",
				"protected readonly total = signal(this.base() * 1.15);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly base = signal(100);",
				"protected readonly total = signal(this.base() * 1.15);",
				"protected readonly zoom = signal(1);"
			)
		);
	});

	it("splits the group when a dependency conflicts with the names", () => {
		expect.assertions(2);

		const result = lint(
			classSource(
				"protected readonly source = signal(42);",
				"protected readonly amount = signal(this.source() * 2);"
			)
		);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(
			classSource(
				"protected readonly source = signal(42);",
				"",
				"protected readonly amount = signal(this.source() * 2);"
			)
		);
	});

	it("follows transitive dependencies", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"protected readonly zone = signal('north');",
				"protected readonly region = signal(this.zone().toUpperCase());",
				"protected readonly label = signal(`Region ${this.region()}`);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly zone = signal('north');",
				"",
				"protected readonly region = signal(this.zone().toUpperCase());",
				"",
				"protected readonly label = signal(`Region ${this.region()}`);"
			)
		);
	});

	it("adds one group for several conflicting dependencies when they allow it", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"protected readonly total = signal(100);",
				"protected readonly source = signal(42);",
				"protected readonly budget = signal(this.total() / 2);",
				"protected readonly amount = signal(this.source() * 2);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly source = signal(42);",
				"protected readonly total = signal(100);",
				"",
				"protected readonly amount = signal(this.source() * 2);",
				"protected readonly budget = signal(this.total() / 2);"
			)
		);
	});

	it("moves comments with their signals when splitting", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"// The answer.",
				"protected readonly source = signal(42); // fixed",
				"protected readonly zoom = signal(1);",
				"/** Twice the answer. */",
				"protected readonly amount = signal<number>(",
				"\tthis.source() * 2,",
				"); // derived once"
			)
		);

		expect(result.output).toBe(
			classSource(
				"// The answer.",
				"protected readonly source = signal(42); // fixed",
				"protected readonly zoom = signal(1);",
				"",
				"/** Twice the answer. */",
				"protected readonly amount = signal<number>(",
				"\tthis.source() * 2,",
				"); // derived once"
			)
		);
	});

	it("splits signals written on one line", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"protected readonly source = signal(42); protected readonly amount = signal(this.source() * 2);"
			)
		);

		expect(lint(result.output).messages).toStrictEqual([]);
	});

	it("keeps existing groups apart, so a read across them adds no group", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"protected readonly source = signal(42);",
				"",
				"protected readonly zoom = signal(1);",
				"protected readonly amount = signal(this.source() * 2);"
			)
		);

		expect(result.output).toBe(
			classSource(
				"protected readonly source = signal(42);",
				"",
				"protected readonly amount = signal(this.source() * 2);",
				"protected readonly zoom = signal(1);"
			)
		);
	});

	it.each([
		["accessibility", "protected readonly zoom = signal(1);", "readonly page = signal(0);"],
		["readonly", "protected readonly zoom = signal(1);", "protected page = signal(0);"],
		["static", "protected static readonly zoom = signal(1);", "protected readonly page = signal(0);"]
	])("starts a new group when %s changes", (_modifier, first, second) => {
		expect.assertions(1);

		expect(lint(classSource(first, second)).messages).toStrictEqual([]);
	});

	it.each([
		["a computed()", "protected readonly count = computed(() => this.items().length);"],
		["a linkedSignal()", "protected readonly selected = linkedSignal(() => this.items()[0]);"],
		["an input()", "readonly value = input('');"],
		["a method", "protected refresh(): void {}"],
		["an access on the result", "protected readonly node = signal(0).asReadonly();"],
		["a call through a namespace", "protected readonly sum = core.signal(0);"]
	])("does not sort across %s", (_member, member) => {
		expect.assertions(1);

		const code = classSource(
			"protected readonly zoom = signal(1);",
			member,
			"protected readonly page = signal(0);"
		);

		expect(lint(code).messages).toStrictEqual([]);
	});

	it("fixes reads of members outside the group, which sorting does not move", () => {
		expect.assertions(1);

		const result = lint(
			classSource(
				"private readonly config = inject(Config);",
				"",
				"protected readonly zoom = signal(this.config.zoom);",
				"protected readonly page = signal(0, { equal: this.samePage });",
				"protected readonly label = signal(function () { return this.name; });"
			)
		);

		expect(result.output).toBe(
			classSource(
				"private readonly config = inject(Config);",
				"",
				"protected readonly label = signal(function () { return this.name; });",
				"protected readonly page = signal(0, { equal: this.samePage });",
				"protected readonly zoom = signal(this.config.zoom);"
			)
		);
	});

	it.each([
		["calls a method", "protected readonly amount = signal(this.double());"],
		["calls a computed", "protected readonly amount = signal(this.doubled());"],
		["reads an accessor", "protected readonly amount = signal(this.twice);"],
		["passes the instance", "protected readonly amount = signal(initialFor(this));"],
		["reads with a computed key", "protected readonly amount = signal(this['source']());"],
		["reaches super", "protected readonly amount = signal(super.initial());"]
	])("reports without a fix when an initial value %s", (_case, member) => {
		expect.assertions(2);

		const code = classSource(
			"protected readonly source = signal(42);",
			member,
			"",
			"protected get twice(): number {",
			"\treturn this.source() * 2;",
			"}",
			"",
			"protected double(): number {",
			"\treturn this.source() * 2;",
			"}",
			"",
			"protected readonly doubled = computed(() => this.source() * 2);"
		);
		const result = lint(code);

		expect(result.messages).toMatchObject([unsorted]);
		expect(result.output).toBe(code);
	});

	it("produces a fixed point", () => {
		expect.assertions(2);

		const fixed = lint(
			classSource(
				"protected readonly zone = signal('north'); // default",
				"protected readonly region = signal(this.zone().toUpperCase());",
				"protected readonly label = signal(`Region ${this.region()}`);",
				"protected readonly count = signal(0);",
				"",
				"private readonly tab = signal(0);",
				"private readonly anchor = signal('');"
			)
		).output;
		const again = lint(fixed);

		expect(again.messages).toStrictEqual([]);
		expect(again.output).toBe(fixed);
	});
});
