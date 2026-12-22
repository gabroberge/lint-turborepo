import { describe, expect, it } from "vitest";

import { templateApiUses } from "../template/template-api-uses";
import { inlineUses } from "../testing/inline-uses";
import { deprecatedReads } from "./deprecated-reads";

function reads(template: string): ReturnType<typeof inlineUses> {
	return inlineUses(template, (context) =>
		templateApiUses(context.nodes).reads.flatMap((read) => deprecatedReads(context, read))
	);
}

describe(deprecatedReads, { timeout: 60_000 }, () => {
	it("gives a deprecated member of the component, with the reason of its tag", () => {
		expect.assertions(1);

		expect(reads("{{ heading() }}")).toStrictEqual([["`heading`", "Use `title` instead.", "heading"]]);
	});

	it("gives no reason for a tag that says nothing", () => {
		expect.assertions(1);

		expect(reads("{{ legacy }}")).toStrictEqual([["`legacy`", null, "legacy"]]);
	});

	it("gives a deprecated method called by an event binding", () => {
		expect.assertions(1);

		expect(reads('<button (click)="submit()"></button>')).toStrictEqual([
			["`submit`", "Use `save` instead.", "submit"]
		]);
	});

	it("gives a deprecated member of a value the template reaches", () => {
		expect.assertions(1);

		expect(reads("{{ account.login }}{{ account?.login }}")).toStrictEqual([
			["`login`", "Use `name` instead.", "login"],
			["`login`", "Use `name` instead.", "login"]
		]);
	});

	it("gives a deprecated member read through a name the template declares", () => {
		expect.assertions(1);

		expect(reads("@let user = account; {{ user.login }}")).toStrictEqual([
			["`login`", "Use `name` instead.", "login"]
		]);
	});

	it("gives nothing for a name the template declares from a deprecated member", () => {
		expect.assertions(1);

		expect(reads("@let name = legacy; {{ name }}")).toStrictEqual([["`legacy`", null, "legacy"]]);
	});

	it("gives nothing for a member that is not deprecated", () => {
		expect.assertions(1);

		expect(reads("{{ title() }}{{ account.name }}{{ count }}")).toStrictEqual([]);
	});

	it("gives nothing for a name that resolves to nothing", () => {
		expect.assertions(1);

		expect(reads("{{ missing }}")).toStrictEqual([]);
	});
});
