import { describe, expect, it } from "vitest";

import { concatenatedString } from "./concatenated-string";

describe(concatenatedString, () => {
	describe("when every part is known", () => {
		it("joins the parts in order", () => {
			expect.assertions(1);

			expect(concatenatedString(["users", "/", ":id"])).toBe("users/:id");
		});

		it("returns an empty string for no part", () => {
			expect.assertions(1);

			expect(concatenatedString([])).toBe("");
		});
	});

	describe("when a part is unknown", () => {
		it("returns null", () => {
			expect.assertions(1);

			expect(concatenatedString(["users", null, ":id"])).toBeNull();
		});
	});
});
