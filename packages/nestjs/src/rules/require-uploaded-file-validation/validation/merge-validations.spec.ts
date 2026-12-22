import { describe, expect, it } from "vitest";

import { mergeValidations } from "./merge-validations";

describe(mergeValidations, () => {
	describe("when the sources show different things", () => {
		it("keeps the strongest evidence for size and for type separately", () => {
			expect.assertions(1);

			const merged = mergeValidations([
				{ size: "declared", type: "absent" },
				{ size: "unknown", type: "unknown" },
				{ size: "absent", type: "absent" }
			]);

			expect(merged).toStrictEqual({ size: "declared", type: "unknown" });
		});
	});

	describe("when there is no source", () => {
		it("returns both absent", () => {
			expect.assertions(1);

			expect(mergeValidations([])).toStrictEqual({ size: "absent", type: "absent" });
		});
	});
});
