import { describe, expect, it } from "vitest";

import { probed } from "../testing/probed";
import { instanceValidation } from "./instance-validation";
import type { UploadValidation } from "./upload-validation";

const IMPORT = 'import { FileTypeValidator, MaxFileSizeValidator, ParseIntPipe } from "@nestjs/common";';

const LISTED = new Set(["AntivirusValidator"]);

/** What the `new` expression `instance` validates, after `declaration`. */
function validation(instance: string, declaration = IMPORT): UploadValidation[] {
	return probed([declaration, `probe(${instance});`], (sourceCode, argument) => {
		if (argument.type !== "NewExpression") {
			throw new TypeError("Expected a new expression.");
		}

		return instanceValidation(sourceCode, argument, LISTED);
	});
}

describe(instanceValidation, () => {
	describe("when the class is a built-in validator", () => {
		it("returns a declared size for MaxFileSizeValidator", () => {
			expect.assertions(1);

			expect(validation("new MaxFileSizeValidator({ maxSize: 1_000_000 })")).toStrictEqual([
				{ size: "declared", type: "absent" }
			]);
		});

		it("returns a declared type for FileTypeValidator", () => {
			expect.assertions(1);

			expect(validation('new FileTypeValidator({ fileType: "image/png" })')).toStrictEqual([
				{ size: "absent", type: "declared" }
			]);
		});

		it.each([
			["an alias", "new MaxSize({})", 'import { MaxFileSizeValidator as MaxSize } from "@nestjs/common";'],
			["a namespace import", "new nest.MaxFileSizeValidator({})", 'import * as nest from "@nestjs/common";']
		])("follows %s", (_, instance, declaration) => {
			expect.assertions(1);

			expect(validation(instance, declaration)).toStrictEqual([{ size: "declared", type: "absent" }]);
		});
	});

	describe("when validationPipes lists the name of the class", () => {
		it.each([
			["a plain name", "new AntivirusValidator()"],
			["a namespace member", "new validators.AntivirusValidator()"]
		])("returns size and type configured for %s", (_, instance) => {
			expect.assertions(1);

			expect(validation(instance)).toStrictEqual([{ size: "configured", type: "configured" }]);
		});
	});

	describe("when the class is neither a built-in validator nor listed", () => {
		it.each([
			["a custom class", "new ChecksumValidator()", IMPORT],
			["another class of @nestjs/common", "new ParseIntPipe()", IMPORT],
			[
				"a same-named class of another package",
				"new MaxFileSizeValidator({})",
				'import { MaxFileSizeValidator } from "uploads";'
			],
			["a same-named local class", "new MaxFileSizeValidator({})", "class MaxFileSizeValidator {}"]
		])("returns nothing for %s", (_, instance, declaration) => {
			expect.assertions(1);

			expect(validation(instance, declaration)).toStrictEqual([{ size: "absent", type: "absent" }]);
		});
	});
});
