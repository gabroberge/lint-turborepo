import { describe, expect, it } from "vitest";

import type { Evidence } from "../evidence/evidence";
import { missingSizeProtection } from "./missing-size-protection";

describe(missingSizeProtection, () => {
	describe("when any size protection is required", () => {
		it("returns noSizeLimit without a reception limit and without a size validation", () => {
			expect.assertions(1);

			expect(missingSizeProtection("absent", "absent", "any")).toBe("noSizeLimit");
		});

		it.each<[Evidence, Evidence]>([
			["declared", "absent"],
			["configured", "absent"],
			["unknown", "absent"],
			["absent", "declared"],
			["absent", "unknown"]
		])("returns null for a %s size validation and a %s reception limit", (validation, reception) => {
			expect.assertions(1);

			expect(missingSizeProtection(validation, reception, "any")).toBeNull();
		});
	});

	describe("when the reception limit is required", () => {
		it("returns sizeValidatedAfterReception for a declared size validator without a reception limit", () => {
			expect.assertions(1);

			expect(missingSizeProtection("declared", "absent", "reception")).toBe("sizeValidatedAfterReception");
		});

		it.each<Evidence>(["absent", "configured", "unknown"])(
			"returns noReceptionLimit for a %s size validation without a reception limit",
			(validation) => {
				expect.assertions(1);

				expect(missingSizeProtection(validation, "absent", "reception")).toBe("noReceptionLimit");
			}
		);

		it.each<Evidence>(["declared", "unknown"])("returns null for a %s reception limit", (reception) => {
			expect.assertions(1);

			expect(missingSizeProtection("declared", reception, "reception")).toBeNull();
		});
	});
});
