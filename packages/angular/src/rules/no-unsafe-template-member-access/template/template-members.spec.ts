import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { templateMembers } from "./template-members";

/** The kinds of the member reads of the template, in visiting order. */
function kindsOf(template: string): string[] {
	return templateMembers(parseTemplate(template, "component.ts").nodes).map((read) => read.constructor.name);
}

describe(templateMembers, () => {
	it.each([
		["a property read", "{{ a.b }}", ["PropertyRead", "PropertyRead"]],
		["a safe property read", "{{ a?.b }}", ["SafePropertyRead", "PropertyRead"]],
		["a keyed read", "{{ a[0] }}", ["KeyedRead", "PropertyRead"]],
		["a safe keyed read", "{{ a?.[0] }}", ["SafeKeyedRead", "PropertyRead"]],
		["the receiver before what is read from it", "{{ a.b.c }}", ["PropertyRead", "PropertyRead", "PropertyRead"]]
	])("collects %s", (_name, template, kinds) => {
		expect.assertions(1);

		expect(kindsOf(template)).toStrictEqual(kinds);
	});

	it("collects from the `track` expression of a `@for`", () => {
		expect.assertions(1);

		expect(kindsOf("@for (item of items; track item.id) {}")).toStrictEqual([
			"PropertyRead",
			"PropertyRead",
			"PropertyRead"
		]);
	});

	it("collects nothing without nodes", () => {
		expect.assertions(1);

		expect(templateMembers([])).toStrictEqual([]);
	});
});
