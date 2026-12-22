import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { unusedMembers } from "./unused-members";

/** The names of the unused members of `Panel`, written with `template` inline and `members`. */
function unusedNames(template: string, ...members: string[]): string[] {
	return unusedMembers(inlineContext(template, ...members)).map((member) => member.name);
}

describe(unusedMembers, { timeout: 60_000 }, () => {
	it("gives the private and protected members nothing uses", () => {
		expect.assertions(1);

		expect(unusedNames("", "private hidden = 0;", "protected shown = 0;")).toStrictEqual(["hidden", "shown"]);
	});

	it.each([
		["a public member", "", "total = 0;"],
		["a member the template uses", "{{ total }}", "protected total = 0;"],
		["a lifecycle hook", "", "protected ngOnInit(): void {}"],
		["a field that keeps an effect", "", "private readonly total = effect(() => {});"]
	])("leaves %s", (_name, template, member) => {
		expect.assertions(1);

		expect(unusedNames(template, member)).toStrictEqual([]);
	});

	it("leaves a member the class uses", () => {
		expect.assertions(1);

		expect(
			unusedNames("{{ read() }}", "private total = 0;", "protected read(): number { return this.total; }")
		).toStrictEqual([]);
	});

	it("gives nothing for a class whose every use it cannot see", () => {
		expect.assertions(1);

		expect(unusedNames("@if (true) {", "private hidden = 0;")).toStrictEqual([]);
	});
});
