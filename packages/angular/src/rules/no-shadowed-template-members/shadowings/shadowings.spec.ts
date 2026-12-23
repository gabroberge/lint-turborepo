import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { shadowings } from "./shadowings";

/** The names that `template` hides, with what they hide: `null` for a member of the component. */
function hidden(template: string): [string, string | null][] {
	return shadowings(inlineContext(template).context).map((shadowing) => [shadowing.name, shadowing.hides]);
}

describe(shadowings, { timeout: 60_000 }, () => {
	it("gives a declaration named like a member of the component", () => {
		expect.assertions(1);

		expect(hidden("@let name = 1;")).toStrictEqual([["name", null]]);
	});

	it("gives a declaration named like a member of the base class", () => {
		expect.assertions(1);

		expect(hidden("<input #inherited />")).toStrictEqual([["inherited", null]]);
	});

	it("gives a declaration named like a variable of an enclosing scope, with its kind", () => {
		expect.assertions(1);

		expect(hidden("@let x = 1; @if (title()) { @let x = 2; }")).toStrictEqual([["x", "`@let` declaration"]]);
	});

	it("gives the enclosing variable for a name that is also a member", () => {
		expect.assertions(1);

		expect(hidden("@if (title(); as name) { @if (title()) { @let name = 2; } }")).toStrictEqual([
			["name", null],
			["name", "`@if` alias"]
		]);
	});

	it("gives the location of the declared name", () => {
		expect.assertions(1);

		const { code, context } = inlineContext("<input #name />");
		const [shadowing] = shadowings(context);

		expect(code.slice(shadowing?.span.start, shadowing?.span.end)).toBe("name");
	});

	it.each([
		["an alias that is a call of the member", "@if (user(); as user) {}"],
		["a `@let` that is a read of the member", "@let user = user;"],
		["a name no member has", "<input #field />"],
		["the reference that the view query named after it resolves to", "<dialog #dialog></dialog>"]
	])("gives nothing for %s", (_name, template) => {
		expect.assertions(1);

		expect(hidden(template)).toStrictEqual([]);
	});

	it("gives a queried reference when an enclosing variable has the name", () => {
		expect.assertions(1);

		expect(hidden("@let dialog = 1; @if (title()) { <dialog #dialog></dialog> }")).toStrictEqual([
			["dialog", null],
			["dialog", "`@let` declaration"]
		]);
	});

	it("gives an alias of the member's own value when an enclosing variable has the name", () => {
		expect.assertions(1);

		expect(hidden("@let user = 1; @if (title()) { @if (user(); as user) {} }")).toStrictEqual([
			["user", null],
			["user", "`@let` declaration"]
		]);
	});
});
