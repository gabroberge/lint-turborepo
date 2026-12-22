import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { unsafeCalls } from "./unsafe-calls";

/** The text of the callees of the unsafe calls of the template of the fixture component. */
function calleesIn(template: string): string[] {
	const { code, context } = inlineContext(template);

	return unsafeCalls(context).map((call) => code.slice(call.span.start, call.span.end));
}

describe(unsafeCalls, { timeout: 60_000 }, () => {
	it("gives the callee of a call of a value typed any", () => {
		expect.assertions(1);

		expect(calleesIn("{{ legacy.format(1) }} {{ legacy?.() }}")).toStrictEqual(["legacy.format", "legacy"]);
	});

	it("gives a call of the result of a call of any, outer call first", () => {
		expect.assertions(1);

		expect(calleesIn("{{ legacy()() }}")).toStrictEqual(["legacy()", "legacy"]);
	});

	it("gives nothing for what is typed, a function, unknown or cast", () => {
		expect.assertions(1);

		expect(calleesIn("{{ format(1) }} {{ callback() }} {{ mystery() }} {{ $any(legacy)() }}")).toStrictEqual([]);
	});
});
