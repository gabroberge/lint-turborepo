import { describe, expect, it } from "vitest";

import { inlineUses } from "../testing/inline-uses";
import { deprecatedUses } from "./deprecated-uses";

describe(deprecatedUses, { timeout: 60_000 }, () => {
	it("gives the directives, then the bindings, the pipes and the members", () => {
		expect.assertions(1);

		const uses = inlineUses(
			'<app-old-card [size]="count" /><app-card [width]="count" (dismissed)="save()" />{{ legacy | old }}',
			deprecatedUses
		);

		expect(uses).toStrictEqual([
			["The component `OldCard`", "Use `app-card` instead.", "app-old-card"],
			["The input `width` of `Card`", "Use `size` instead.", "width"],
			["The output `dismissed` of `Card`", "Use `closed` instead.", "dismissed"],
			["The pipe `old`", "Use the `label` pipe instead.", "old"],
			["`legacy`", null, "legacy"]
		]);
	});

	it("gives the uses in the `track` expression of a `@for`", () => {
		expect.assertions(1);

		const uses = inlineUses("@for (item of [account]; track item.login) { {{ item.name }} }", deprecatedUses);

		expect(uses).toStrictEqual([["`login`", "Use `name` instead.", "login"]]);
	});

	it("gives nothing for a template that uses no deprecated API", () => {
		expect.assertions(1);

		const uses = inlineUses(
			'<app-card [size]="count" (closed)="save()" appTip="x" />{{ title() | label }}',
			deprecatedUses
		);

		expect(uses).toStrictEqual([]);
	});
});
