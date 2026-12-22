import { describe, expect, it } from "vitest";

import { probed } from "../testing/probed";
import { pipeValidation } from "./pipe-validation";
import type { UploadValidation } from "./upload-validation";

const IMPORTS = [
	'import { MaxFileSizeValidator, ParseFilePipe, ParseFilePipeBuilder } from "@nestjs/common";',
	'import { ImagePipe } from "./image.pipe";',
	'const FILE_KEY = "avatar";'
];

const LISTED = new Set(["AntivirusPipe"]);

/** What the argument `pipe` of `@UploadedFile()` validates, after `declarations`. */
function validation(pipe: string, declarations = IMPORTS): UploadValidation[] {
	return probed([...declarations, `probe(${pipe});`], (sourceCode, argument) =>
		pipeValidation(sourceCode, argument, LISTED)
	);
}

describe(pipeValidation, () => {
	describe("when the argument is a ParseFilePipe created in place", () => {
		it.each([
			["alone", "new ParseFilePipe({ validators: [new MaxFileSizeValidator({ maxSize: 1_000_000 })] })"],
			[
				"under a wrapper",
				"new ParseFilePipe({ validators: [new MaxFileSizeValidator({ maxSize: 1 })] }) as never"
			]
		])("returns what its validators do, %s", (_, pipe) => {
			expect.assertions(1);

			expect(validation(pipe)).toStrictEqual([{ size: "declared", type: "absent" }]);
		});

		it("returns nothing for a pipe without validators", () => {
			expect.assertions(1);

			expect(validation("new ParseFilePipe()")).toStrictEqual([{ size: "absent", type: "absent" }]);
		});
	});

	describe("when the argument is a builder chain", () => {
		it("returns what its steps add", () => {
			expect.assertions(1);

			const found = validation("new ParseFilePipeBuilder().addMaxSizeValidator({ maxSize: 1_000_000 }).build()");

			expect(found).toStrictEqual([{ size: "declared", type: "absent" }]);
		});
	});

	describe("when validationPipes lists the name", () => {
		it.each([
			["an instance", "new AntivirusPipe()"],
			["the class", "AntivirusPipe"],
			["a namespace member", "pipes.AntivirusPipe"]
		])("returns size and type configured for %s", (_, pipe) => {
			expect.assertions(1);

			expect(validation(pipe)).toStrictEqual([{ size: "configured", type: "configured" }]);
		});
	});

	describe("when the file shows the argument validates no file", () => {
		it.each([
			["the file key", '"avatar"', IMPORTS],
			["a file key in a template literal", "`avatar`", IMPORTS],
			["a file key in a constant of the file", "FILE_KEY", IMPORTS],
			["an instance of an unlisted pipe", "new ImagePipe()", IMPORTS],
			["ParseFilePipe by its class", "ParseFilePipe", IMPORTS],
			[
				"a same-named pipe of another package",
				"new ParseFilePipe({ validators: [new MaxFileSizeValidator({})] })",
				['import { ParseFilePipe } from "uploads";']
			]
		])("returns nothing for %s", (_, pipe, declarations) => {
			expect.assertions(1);

			expect(validation(pipe, declarations)).toStrictEqual([{ size: "absent", type: "absent" }]);
		});
	});

	describe("when the file does not show what the argument is", () => {
		it.each([
			["an imported name", "ImagePipe"],
			["a variable", "imagePipe"],
			["a function that returns a pipe", "imagePipe()"],
			["a member of an object", "this.pipes.image"],
			["a spread", "...pipes"]
		])("returns size and type unknown for %s", (_, pipe) => {
			expect.assertions(1);

			expect(validation(pipe)).toStrictEqual([{ size: "unknown", type: "unknown" }]);
		});
	});
});
