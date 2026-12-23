import { describe, expect, it } from "vitest";

import { memberScope } from "./member-scope";

describe(memberScope, () => {
	describe("when the name is a member of the Scope enum", () => {
		it.each([
			["DEFAULT", "default"],
			["REQUEST", "request"],
			["TRANSIENT", "transient"]
		])("gives the scope of %s", (name, scope) => {
			expect.assertions(1);

			expect(memberScope(name)).toBe(scope);
		});
	});

	describe("when the name is not a member of the Scope enum", () => {
		it("returns unknown", () => {
			expect.assertions(1);

			expect(memberScope("SESSION")).toBe("unknown");
		});
	});
});
