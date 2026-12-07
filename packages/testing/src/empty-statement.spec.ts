import { describe, expect, it } from "vitest";

import { emptyStatement } from "./empty-statement";

describe(emptyStatement, () => {
	it("builds an empty statement", () => {
		expect.assertions(1);

		expect(emptyStatement()).toStrictEqual({ type: "EmptyStatement" });
	});

	it("builds a distinct node on each call", () => {
		expect.assertions(1);

		expect(emptyStatement()).not.toBe(emptyStatement());
	});
});
