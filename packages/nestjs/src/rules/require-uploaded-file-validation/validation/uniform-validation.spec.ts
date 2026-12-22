import { describe, expect, it } from "vitest";

import { uniformValidation } from "./uniform-validation";

describe(uniformValidation, () => {
	describe("when a source cannot be read", () => {
		it("gives size and type the same evidence", () => {
			expect.assertions(1);

			expect(uniformValidation("unknown")).toStrictEqual({ size: "unknown", type: "unknown" });
		});
	});
});
