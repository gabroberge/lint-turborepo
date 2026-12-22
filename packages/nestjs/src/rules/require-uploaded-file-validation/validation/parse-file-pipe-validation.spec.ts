import { describe, expect, it } from "vitest";

import { probed } from "../testing/probed";
import { parseFilePipeValidation } from "./parse-file-pipe-validation";
import type { UploadValidation } from "./upload-validation";

const IMPORT = 'import { FileTypeValidator, MaxFileSizeValidator, ParseFilePipe } from "@nestjs/common";';

const SIZE = "new MaxFileSizeValidator({ maxSize: 1_000_000 })";
const TYPE = 'new FileTypeValidator({ fileType: "image/png" })';

/** What `new ParseFilePipe(options)` validates. */
function validation(options: string): UploadValidation[] {
	return probed([IMPORT, `probe(new ParseFilePipe(${options}));`], (sourceCode, argument) => {
		if (argument.type !== "NewExpression") {
			throw new TypeError("Expected a new expression.");
		}

		return parseFilePipeValidation(sourceCode, argument, new Set(["AntivirusValidator"]));
	});
}

describe(parseFilePipeValidation, () => {
	describe("when the pipe lists validators", () => {
		it.each<[string, string, UploadValidation]>([
			["a size validator", `{ validators: [${SIZE}] }`, { size: "declared", type: "absent" }],
			["a type validator", `{ validators: [${TYPE}] }`, { size: "absent", type: "declared" }],
			["both", `{ validators: [${SIZE}, ${TYPE}] }`, { size: "declared", type: "declared" }],
			[
				"a validator listed in validationPipes",
				"{ validators: [new AntivirusValidator()] }",
				{ size: "configured", type: "configured" }
			],
			[
				"a custom validator",
				"{ validators: [new ChecksumValidator()], fileIsRequired: false }",
				{ size: "absent", type: "absent" }
			]
		])("returns what they validate for %s", (_, options, expected) => {
			expect.assertions(1);

			expect(validation(options)).toStrictEqual([expected]);
		});

		it("keeps what is declared beside a validator that cannot be read", () => {
			expect.assertions(1);

			expect(validation(`{ validators: [${SIZE}, ...others] }`)).toStrictEqual([
				{ size: "declared", type: "unknown" }
			]);
		});
	});

	describe("when the pipe lists no validator", () => {
		it.each([
			["no options", ""],
			["options without validators", "{ fileIsRequired: false }"],
			["an empty array", "{ validators: [] }"]
		])("returns nothing for %s", (_, options) => {
			expect.assertions(1);

			expect(validation(options)).toStrictEqual([{ size: "absent", type: "absent" }]);
		});
	});

	describe("when the validators cannot be read", () => {
		it.each([
			["options in a variable", "options"],
			["a spread in the options", "{ ...options }"],
			["validators in a variable", "{ validators }"],
			["validators a call returns", "{ validators: imageValidators() }"],
			["a validator in a variable", "{ validators: [sizeValidator] }"]
		])("returns size and type unknown for %s", (_, options) => {
			expect.assertions(1);

			expect(validation(options)).toStrictEqual([{ size: "unknown", type: "unknown" }]);
		});
	});
});
