import { describe, expect, it } from "vitest";

import { memberList } from "./member-list";

describe(memberList, () => {
	it("writes the members as code", () => {
		expect.assertions(1);

		expect(memberList(['"a"', "Color.Red", "null"])).toBe('`"a"`, `Color.Red`, `null`');
	});

	it("writes five members in full", () => {
		expect.assertions(1);

		expect(memberList(["1", "2", "3", "4", "5"])).toBe("`1`, `2`, `3`, `4`, `5`");
	});

	it("counts the members beyond the fifth", () => {
		expect.assertions(1);

		expect(memberList(["1", "2", "3", "4", "5", "6", "7"])).toBe("`1`, `2`, `3`, `4`, `5` and 2 more");
	});
});
