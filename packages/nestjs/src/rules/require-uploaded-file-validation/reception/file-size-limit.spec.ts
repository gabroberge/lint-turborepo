import { describe, expect, it } from "vitest";

import type { Evidence } from "../evidence/evidence";
import { probed } from "../testing/probed";
import { fileSizeLimit } from "./file-size-limit";

const IMPORT =
	'import { AnyFilesInterceptor, FileFieldsInterceptor, FileInterceptor, FilesInterceptor, NoFilesInterceptor } from "@nestjs/platform-express";';

/** What the expression `interceptor` shows about the file size limit, after `declaration`. */
function limit(interceptor: string, declaration = IMPORT): (Evidence | null)[] {
	return probed([declaration, `probe(${interceptor});`], (sourceCode, argument) => {
		if (argument.type === "SpreadElement") {
			throw new TypeError("An interceptor is not a spread.");
		}

		return fileSizeLimit(sourceCode, argument);
	});
}

describe(fileSizeLimit, () => {
	describe("when the options of a Multer interceptor set limits.fileSize", () => {
		it.each([
			["FileInterceptor", 'FileInterceptor("file", { limits: { fileSize: 1_000_000 } })'],
			["FilesInterceptor", 'FilesInterceptor("files", 10, { limits: { fileSize: 1_000_000 } })'],
			["FileFieldsInterceptor", 'FileFieldsInterceptor([{ name: "avatar" }], { limits: { fileSize: MAX } })'],
			["AnyFilesInterceptor", "AnyFilesInterceptor({ limits: { fileSize: MAX } })"],
			["options with a spread", 'FileInterceptor("file", { ...defaults, limits: { ...limits, fileSize: MAX } })']
		])("returns declared for %s", (_, interceptor) => {
			expect.assertions(1);

			expect(limit(interceptor)).toStrictEqual(["declared"]);
		});

		it("follows an alias of the import", () => {
			expect.assertions(1);

			const found = limit(
				'Upload("file", { limits: { fileSize: MAX } })',
				'import { FileInterceptor as Upload } from "@nestjs/platform-express";'
			);

			expect(found).toStrictEqual(["declared"]);
		});

		it("follows a namespace import", () => {
			expect.assertions(1);

			const found = limit(
				'express.FileInterceptor("file", { limits: { fileSize: MAX } })',
				'import * as express from "@nestjs/platform-express";'
			);

			expect(found).toStrictEqual(["declared"]);
		});
	});

	describe("when the options of a Multer interceptor are read in full without limits.fileSize", () => {
		it.each([
			["no options", 'FileInterceptor("file")'],
			["options without limits", 'FileInterceptor("file", { dest: "uploads" })'],
			["limits without fileSize", 'FileInterceptor("file", { limits: { files: 1 } })'],
			["a maximum count alone", 'FilesInterceptor("files", 10)'],
			["limits written where the maximum count goes", 'FilesInterceptor("files", { limits: { fileSize: MAX } })']
		])("returns absent for %s", (_, interceptor) => {
			expect.assertions(1);

			expect(limit(interceptor)).toStrictEqual(["absent"]);
		});
	});

	describe("when the options of a Multer interceptor cannot be read in full", () => {
		it.each([
			["options in a variable", 'FileInterceptor("file", options)'],
			["a spread in the options", 'FileInterceptor("file", { ...options })'],
			["limits in a variable", 'FileInterceptor("file", { limits })'],
			["limits given by a function", 'FileInterceptor("file", { limits: (request) => limitsOf(request) })'],
			["a spread in the limits", 'FileInterceptor("file", { limits: { ...limits } })'],
			["a spread argument before the options", "FilesInterceptor(...config, { limits: { files: 1 } })"],
			["a spread argument as the options", 'FileInterceptor("file", ...config)']
		])("returns unknown for %s", (_, interceptor) => {
			expect.assertions(1);

			expect(limit(interceptor)).toStrictEqual(["unknown"]);
		});
	});

	describe("when the expression is not a Multer interceptor that receives files", () => {
		it.each([
			["an interceptor that accepts no file", "NoFilesInterceptor({ limits: { fileSize: MAX } })", IMPORT],
			["an interceptor class", "LoggingInterceptor", IMPORT],
			["an interceptor instance", "new LoggingInterceptor()", IMPORT],
			["a Multer interceptor without its call", "FileInterceptor", IMPORT],
			[
				"a same-named function of another package",
				'FileInterceptor("file", { limits: { fileSize: MAX } })',
				'import { FileInterceptor } from "uploads";'
			],
			[
				"a same-named local function",
				'FileInterceptor("file", { limits: { fileSize: MAX } })',
				"const FileInterceptor = () => undefined;"
			]
		])("returns null for %s", (_, interceptor, declaration) => {
			expect.assertions(1);

			expect(limit(interceptor, declaration)).toStrictEqual([null]);
		});
	});
});
