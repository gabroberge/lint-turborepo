import { describe, expect, it } from "vitest";

import { inlineContext } from "./inline-context";
import { memberNamed } from "./member-named";

describe(memberNamed, { timeout: 60_000 }, () => {
	it("gives the member of the name", () => {
		expect.assertions(1);

		expect(memberNamed(inlineContext("", "protected total = 0;"), "total").name).toBe("total");
	});

	it("throws for a name the component does not declare", () => {
		expect.assertions(1);

		expect(() => memberNamed(inlineContext(""), "total")).toThrow("Panel has no member total");
	});
});
