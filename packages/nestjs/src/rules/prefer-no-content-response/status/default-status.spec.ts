import { describe, expect, it } from "vitest";

import { defaultStatus } from "./default-status";

describe(defaultStatus, () => {
	describe("when the method is POST", () => {
		it("is 201", () => {
			expect.assertions(1);

			expect(defaultStatus("POST")).toBe(201);
		});
	});

	describe("when the method is any other", () => {
		it.each(["GET", "DELETE", "PUT", "PATCH", "ALL"] as const)("is 200 for %s", (method) => {
			expect.assertions(1);

			expect(defaultStatus(method)).toBe(200);
		});
	});
});
