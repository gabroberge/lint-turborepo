import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { UploadSummary } from "../testing/upload-summary";
import { uploadSummary } from "../testing/upload-summary";
import { uploadedFiles } from "./uploaded-files";

const COMMON_IMPORT =
	'import { Body, MaxFileSizeValidator, ParseFilePipe, UploadedFile, UploadedFiles } from "@nestjs/common";';

const SIZE_PIPE = "new ParseFilePipe({ validators: [new MaxFileSizeValidator({ maxSize: 1_000_000 })] })";

const NAMES = { decorators: new Set(["ValidatedFile"]), pipes: new Set(["AntivirusPipe"]) };

/** The uploaded files of a method with the parameters `parameters`, after `declaration`. */
function uploads(parameters: string, declaration = COMMON_IMPORT): UploadSummary[] {
	const code = lines(declaration, "class FilesController {", `\tupload(${parameters}) {}`, "}");

	return visitCode<UploadSummary>(code, "files.controller.ts", (context, collect) => ({
		MethodDefinition(node) {
			for (const upload of uploadedFiles(context.sourceCode, node, NAMES)) {
				collect(uploadSummary(context.sourceCode, upload));
			}
		}
	}));
}

describe(uploadedFiles, () => {
	describe("when a parameter has @UploadedFile or @UploadedFiles", () => {
		it.each([
			["@UploadedFile()", "@UploadedFile() file"],
			["@UploadedFiles()", "@UploadedFiles() files"],
			["@UploadedFile", "@UploadedFile file"]
		])("returns %s without validation", (node, parameters) => {
			expect.assertions(1);

			expect(uploads(parameters)).toStrictEqual([{ node, size: "absent", type: "absent" }]);
		});

		it("reads the pipes after a file key", () => {
			expect.assertions(1);

			expect(uploads(`@UploadedFile("avatar", ${SIZE_PIPE}) file`)).toStrictEqual([
				{ node: `@UploadedFile("avatar", ${SIZE_PIPE})`, size: "declared", type: "absent" }
			]);
		});

		it("merges what several pipes validate", () => {
			expect.assertions(1);

			expect(uploads(`@UploadedFiles(${SIZE_PIPE}, typePipe) files`)).toStrictEqual([
				{ node: `@UploadedFiles(${SIZE_PIPE}, typePipe)`, size: "declared", type: "unknown" }
			]);
		});

		it("counts a pipe listed in the names as configured", () => {
			expect.assertions(1);

			expect(uploads("@UploadedFile(AntivirusPipe) file")).toStrictEqual([
				{ node: "@UploadedFile(AntivirusPipe)", size: "configured", type: "configured" }
			]);
		});

		it("follows an alias of the import", () => {
			expect.assertions(1);

			const found = uploads("@Upload() file", 'import { UploadedFile as Upload } from "@nestjs/common";');

			expect(found).toStrictEqual([{ node: "@Upload()", size: "absent", type: "absent" }]);
		});

		it("returns one entry per parameter, in source order", () => {
			expect.assertions(1);

			const found = uploads("@UploadedFile() file, @Body() body, @UploadedFiles() files");

			expect(found.map((upload) => upload.node)).toStrictEqual(["@UploadedFile()", "@UploadedFiles()"]);
		});
	});

	describe("when a parameter has a decorator listed in the names", () => {
		it.each([
			["a call", "@ValidatedFile() file", "@ValidatedFile()"],
			["a bare decorator", "@ValidatedFile file", "@ValidatedFile"],
			["a namespace member", "@uploads.ValidatedFile() file", "@uploads.ValidatedFile()"]
		])("returns it with size and type configured for %s", (_, parameters, node) => {
			expect.assertions(1);

			expect(uploads(parameters)).toStrictEqual([{ node, size: "configured", type: "configured" }]);
		});

		it("merges it with an @UploadedFile of the same parameter", () => {
			expect.assertions(1);

			expect(uploads("@UploadedFile() @ValidatedFile() file")).toStrictEqual([
				{ node: "@UploadedFile()", size: "configured", type: "configured" }
			]);
		});
	});

	describe("when no parameter receives an uploaded file", () => {
		it.each([
			["no decorator", "file", COMMON_IMPORT],
			["another decorator of the package", "@Body() body", COMMON_IMPORT],
			["an unlisted decorator", "@AvatarFile() file", COMMON_IMPORT],
			[
				"a same-named decorator of another package",
				"@UploadedFile() file",
				'import { UploadedFile } from "uploads";'
			],
			["a same-named local decorator", "@UploadedFile() file", "const UploadedFile = () => () => undefined;"]
		])("returns nothing for %s", (_, parameters, declaration) => {
			expect.assertions(1);

			expect(uploads(parameters, declaration)).toStrictEqual([]);
		});
	});
});
