import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { unsafeMembers } from "./unsafe-members";

/** The names, or `null` for a key, of the unsafe members of the template of the fixture component. */
function namesIn(template: string): (string | null)[] {
	return unsafeMembers(inlineContext(template).context).map((member) => member.name);
}

describe(unsafeMembers, { timeout: 60_000 }, () => {
	it("gives the name of a property read from any, and none for a key", () => {
		expect.assertions(1);

		expect(namesIn("{{ payload.user }} {{ payload[0] }}")).toStrictEqual(["user", null]);
	});

	it("gives the first member of a chain only", () => {
		expect.assertions(1);

		expect(namesIn("{{ payload.user.name }}")).toStrictEqual(["user"]);
	});

	it("gives the first member of a chain whose links are asserted not null or in parentheses", () => {
		expect.assertions(1);

		expect(namesIn("{{ (payload.user)!.name }}")).toStrictEqual(["user"]);
	});

	it("gives a member read from the result of a call of any", () => {
		expect.assertions(1);

		expect(namesIn("{{ payload.format().name }}")).toStrictEqual(["name", "format"]);
	});

	it("gives nothing for what is typed, unknown or cast", () => {
		expect.assertions(1);

		expect(namesIn("{{ owner.name }} {{ mystery }} {{ $any(payload).user }}")).toStrictEqual([]);
	});

	it("gives the span of the name and of the brackets", () => {
		expect.assertions(1);

		const { code, context } = inlineContext("{{ payload.user }}{{ payload[0] }}");
		const start = code.indexOf("user");
		const brackets = code.indexOf("[0]");

		expect(unsafeMembers(context).map((member) => member.span)).toStrictEqual([
			{ end: start + 4, start },
			{ end: brackets + 3, start: brackets }
		]);
	});
});
