import { describe, expect, it } from "vitest";

import { probed } from "../testing/probed";
import type { UploadValidation } from "./upload-validation";
import { validatorValidation } from "./validator-validation";

/** What the validator `validator` validates. */
function validation(validator: string): UploadValidation[] {
	return probed(
		['import { MaxFileSizeValidator } from "@nestjs/common";', `probe(${validator});`],
		(sourceCode, argument) => validatorValidation(sourceCode, argument, new Set())
	);
}

describe(validatorValidation, () => {
	describe("when the validator is created in place", () => {
		it.each([
			["alone", "new MaxFileSizeValidator({ maxSize: 1_000_000 })"],
			["under a wrapper", "new MaxFileSizeValidator({ maxSize: 1_000_000 }) as never"]
		])("returns what its class validates, %s", (_, validator) => {
			expect.assertions(1);

			expect(validation(validator)).toStrictEqual([{ size: "declared", type: "absent" }]);
		});
	});

	describe("when the validator is not created in place", () => {
		it.each([
			["a variable", "sizeValidator"],
			["a call", "sizeValidator()"],
			["a spread", "...validators"]
		])("returns size and type unknown for %s", (_, validator) => {
			expect.assertions(1);

			expect(validation(validator)).toStrictEqual([{ size: "unknown", type: "unknown" }]);
		});
	});
});
