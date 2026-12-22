import { describe, expect, it } from "vitest";

import { inlineContext } from "./inline-context";

describe(inlineContext, { timeout: 60_000 }, () => {
	it("gives the context of the component with its members", () => {
		expect.assertions(2);

		const context = inlineContext("{{ total }}", "protected total = 0;");

		expect(context.component).toBe("Panel");
		expect(context.declaration.members.map((member) => member.name?.getText())).toStrictEqual(["total"]);
	});
});
