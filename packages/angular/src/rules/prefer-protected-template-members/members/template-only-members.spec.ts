import { describe, expect, it } from "vitest";

import { componentSource } from "../testing/component-source";
import { fixtureContext } from "../testing/fixture-context";
import { templateOnlyMembers } from "./template-only-members";

/** The names of the template-only members of `Orders`, written with `template` inline and `members`. */
function memberNames(template: string, ...members: string[]): string[] {
	const code = componentSource(`template: \`${template}\``, ...members);

	return templateOnlyMembers(fixtureContext("component.ts", "Orders", code)).map((member) => member.name);
}

describe(templateOnlyMembers, { timeout: 60_000 }, () => {
	it("gives the public members the template uses", () => {
		expect.assertions(1);

		expect(memberNames("{{ total }} {{ label }}", "total = 0;", "public label = '';")).toStrictEqual([
			"total",
			"label"
		]);
	});

	it.each([
		["a protected member", "protected total = 0;"],
		["a private member", "private total = 0;"]
	])("leaves %s", (_name, member) => {
		expect.assertions(1);

		expect(memberNames("{{ total }}", member)).toStrictEqual([]);
	});

	it("leaves a public member the template does not use", () => {
		expect.assertions(1);

		expect(memberNames("", "total = 0;")).toStrictEqual([]);
	});

	it("leaves an input the template uses", () => {
		expect.assertions(1);

		expect(memberNames("{{ total() }}", "total = input(0);")).toStrictEqual([]);
	});

	it("leaves a member another file uses", () => {
		expect.assertions(1);

		expect(templateOnlyMembers(fixtureContext("cart.ts", "Cart")).map((member) => member.name)).toStrictEqual([
			"total"
		]);
	});
});
