import { describe, expect, it } from "vitest";

import { routeText } from "./route-text";

describe(routeText, () => {
	describe("when the prefix and the path have segments", () => {
		it("joins them", () => {
			expect.assertions(1);

			expect(routeText("orgs/:orgId", "users/:id")).toBe("orgs/:orgId/users/:id");
		});

		it("drops the slashes around them", () => {
			expect.assertions(1);

			expect(routeText("/users/", "/:id/")).toBe("users/:id");
		});
	});

	describe("when one of them is the root", () => {
		it.each([
			["the prefix", "", ":id", ":id"],
			["the path", "users", "", "users"],
			["the path, written as a slash", "users", "/", "users"]
		])("returns the other for %s", (_, prefix, path, expected) => {
			expect.assertions(1);

			expect(routeText(prefix, path)).toBe(expected);
		});
	});

	describe("when both are the root", () => {
		it("returns a slash", () => {
			expect.assertions(1);

			expect(routeText("", "")).toBe("/");
		});
	});
});
