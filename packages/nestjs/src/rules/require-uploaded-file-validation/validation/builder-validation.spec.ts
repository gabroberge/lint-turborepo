import { describe, expect, it } from "vitest";

import { probed } from "../testing/probed";
import { builderValidation } from "./builder-validation";
import type { UploadValidation } from "./upload-validation";

const IMPORT = 'import { FileTypeValidator, ParseFilePipeBuilder } from "@nestjs/common";';

const SIZE = "addMaxSizeValidator({ maxSize: 1_000_000 })";
const TYPE = 'addFileTypeValidator({ fileType: "image/png" })';

/** What the pipe the call `call` returns validates, after `declaration`. */
function validation(call: string, declaration = IMPORT): UploadValidation[] {
	return probed([declaration, `probe(${call});`], (sourceCode, argument) => {
		if (argument.type !== "CallExpression") {
			throw new TypeError("Expected a call.");
		}

		return builderValidation(sourceCode, argument, new Set());
	});
}

describe(builderValidation, () => {
	describe("when the chain is written on a new ParseFilePipeBuilder", () => {
		it.each<[string, string, UploadValidation]>([
			["a size validator", `.${SIZE}.build()`, { size: "declared", type: "absent" }],
			["a type validator", `.${TYPE}.build()`, { size: "absent", type: "declared" }],
			["both", `.${SIZE}.${TYPE}.build({ fileIsRequired: false })`, { size: "declared", type: "declared" }],
			[
				"a validator added by its instance",
				'.addValidator(new FileTypeValidator({ fileType: "image/png" })).build()',
				{ size: "absent", type: "declared" }
			],
			["no validator", ".build()", { size: "absent", type: "absent" }]
		])("returns what its steps add for %s", (_, chain, expected) => {
			expect.assertions(1);

			expect(validation(`new ParseFilePipeBuilder()${chain}`)).toStrictEqual([expected]);
		});

		it.each<[string, string, UploadValidation]>([
			[
				"a validator held by a variable",
				`.${SIZE}.addValidator(checksum).build()`,
				{ size: "declared", type: "unknown" }
			],
			["a step it does not know", `.${SIZE}.with(defaults).build()`, { size: "declared", type: "unknown" }]
		])("keeps what is declared beside %s", (_, chain, expected) => {
			expect.assertions(1);

			expect(validation(`new ParseFilePipeBuilder()${chain}`)).toStrictEqual([expected]);
		});

		it("follows an alias of the import", () => {
			expect.assertions(1);

			const found = validation(
				`new Builder().${SIZE}.build()`,
				'import { ParseFilePipeBuilder as Builder } from "@nestjs/common";'
			);

			expect(found).toStrictEqual([{ size: "declared", type: "absent" }]);
		});
	});

	describe("when the call is not a chain on a new ParseFilePipeBuilder", () => {
		it.each([
			["a builder held by a variable", `builder.${SIZE}.build()`, IMPORT],
			["a function that returns a pipe", "imagePipe()", IMPORT],
			[
				"a same-named builder of another package",
				`new ParseFilePipeBuilder().${SIZE}.build()`,
				'import { ParseFilePipeBuilder } from "uploads";'
			]
		])("returns size and type unknown for %s", (_, call, declaration) => {
			expect.assertions(1);

			expect(validation(call, declaration)).toStrictEqual([{ size: "unknown", type: "unknown" }]);
		});
	});
});
