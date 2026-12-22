import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { requireUploadedFileValidationRule } from "./require-uploaded-file-validation";
import { lint } from "./testing/lint";

interface Handler {
	classDecorators?: string[];
	decorators?: string[];
	parameters: string;
}

const RULE_ID = "nestjs/require-uploaded-file-validation";

const noSizeLimit = { messageId: "noSizeLimit", ruleId: RULE_ID };
const noReceptionLimit = { messageId: "noReceptionLimit", ruleId: RULE_ID };
const sizeValidatedAfterReception = { messageId: "sizeValidatedAfterReception", ruleId: RULE_ID };
const noTypeValidation = { messageId: "noTypeValidation", ruleId: RULE_ID };

const IMPORTS = [
	'import { Controller, FileTypeValidator, MaxFileSizeValidator, ParseFilePipe, ParseFilePipeBuilder, Post, UploadedFile, UploadedFiles, UseInterceptors } from "@nestjs/common";',
	'import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";'
];

const SET_RECEPTION_LIMIT = "Set `limits.fileSize` on the interceptor to bound what is received";

const UNLIMITED = '@UseInterceptors(FileInterceptor("file"))';
const LIMITED = '@UseInterceptors(FileInterceptor("file", { limits: { fileSize: 1_000_000 } }))';

const SIZE_VALIDATOR = "new MaxFileSizeValidator({ maxSize: 1_000_000 })";
const TYPE_VALIDATOR = 'new FileTypeValidator({ fileType: "image/png" })';

const SIZE_PIPE = `new ParseFilePipe({ validators: [${SIZE_VALIDATOR}] })`;
const TYPE_PIPE = `new ParseFilePipe({ validators: [${TYPE_VALIDATOR}] })`;

const TYPE_REQUIRED = { requireTypeValidation: true };
const RECEPTION_REQUIRED = { sizeLimit: "reception" };

/** A `files` controller whose handler `upload` has the decorators and parameters given. */
function controller({ classDecorators = [], decorators = [], parameters }: Handler): string {
	return lines(
		...IMPORTS,
		"",
		'@Controller("files")',
		...classDecorators,
		"export class FilesController {",
		"\t@Post()",
		...decorators.map((decorator) => `\t${decorator}`),
		`\tupload(${parameters}) {}`,
		"}"
	);
}

/** A handler under `decorators` that receives one file through `@UploadedFile(pipes)`. */
function receiving(pipes: string, ...decorators: string[]): string {
	return controller({ decorators, parameters: `@UploadedFile(${pipes}) file: Express.Multer.File` });
}

describe("require-uploaded-file-validation", () => {
	describe("meta", () => {
		it("warns by default", () => {
			expect.assertions(1);

			expect(requireUploadedFileValidationRule.defaultSeverity).toBe("warn");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(requireUploadedFileValidationRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(requireUploadedFileValidationRule.meta?.fixable).toBeUndefined();
			expect(requireUploadedFileValidationRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when no size protection is declared", () => {
		it("reports the decorator of the uploaded file", () => {
			expect.assertions(2);

			const code = receiving("", UNLIMITED);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...noSizeLimit,
					column: 9,
					endColumn: 24,
					line: 8,
					message: `No size limit is declared for this uploaded file. ${SET_RECEPTION_LIMIT}, or add a \`MaxFileSizeValidator\` to reject it after reception.`
				}
			]);
			expect(result.output).toBe(code);
		});

		it.each([
			["a pipe without options", "new ParseFilePipe()"],
			["a pipe without validators", "new ParseFilePipe({ fileIsRequired: false })"],
			["a pipe with an empty validators array", "new ParseFilePipe({ validators: [] })"],
			["a pipe with a type validator only", TYPE_PIPE],
			["a builder without a size validator", "new ParseFilePipeBuilder().build()"],
			["a file key alone", '"avatar"'],
			["a pipe instance of an unlisted class", "new ImagePipe()"]
		])("reports %s", (_, pipes) => {
			expect.assertions(1);

			expect(lint(receiving(pipes, UNLIMITED)).messages).toMatchObject([noSizeLimit]);
		});

		it("reports a handler without any interceptor", () => {
			expect.assertions(1);

			expect(lint(receiving("new ParseFilePipe()")).messages).toMatchObject([noSizeLimit]);
		});

		it("reports @UploadedFiles()", () => {
			expect.assertions(1);

			const code = controller({
				decorators: ['@UseInterceptors(FilesInterceptor("files", 10))'],
				parameters: "@UploadedFiles() files: Express.Multer.File[]"
			});

			expect(lint(code).messages).toMatchObject([noSizeLimit]);
		});

		it("reports each uploaded file of a handler", () => {
			expect.assertions(1);

			const code = controller({
				decorators: [UNLIMITED],
				parameters: `@UploadedFile() avatar: unknown, @UploadedFile(${SIZE_PIPE}) banner: unknown, @UploadedFile() cover: unknown`
			});

			expect(lint(code).messages).toMatchObject([noSizeLimit, noSizeLimit]);
		});
	});

	describe("when a size validation is declared", () => {
		it.each([
			["a MaxFileSizeValidator in a ParseFilePipe", SIZE_PIPE],
			[
				"a MaxFileSizeValidator beside a type validator",
				`new ParseFilePipe({ validators: [${TYPE_VALIDATOR}, ${SIZE_VALIDATOR}] })`
			],
			[
				"addMaxSizeValidator() on the builder",
				"new ParseFilePipeBuilder().addMaxSizeValidator({ maxSize: 1_000_000 }).build()"
			],
			["a pipe after the file key", `"avatar", ${SIZE_PIPE}`]
		])("accepts %s", (_, pipes) => {
			expect.assertions(1);

			expect(lint(receiving(pipes, UNLIMITED)).messages).toStrictEqual([]);
		});
	});

	describe("when a reception limit is declared", () => {
		it.each<[string, Partial<Handler>]>([
			["limits.fileSize on the handler's interceptor", { decorators: [LIMITED] }],
			["limits.fileSize on the class's interceptor", { classDecorators: [LIMITED] }],
			[
				"limits.fileSize in the third argument of FilesInterceptor",
				{ decorators: ['@UseInterceptors(FilesInterceptor("files", 10, { limits: { fileSize: 1_000_000 } }))'] }
			]
		])("accepts %s", (_, decorators) => {
			expect.assertions(1);

			const code = controller({ ...decorators, parameters: "@UploadedFile() file: Express.Multer.File" });

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a protection cannot be read", () => {
		it.each([
			["interceptor options in a variable", '@UseInterceptors(FileInterceptor("file", options))'],
			["a spread in the interceptor options", '@UseInterceptors(FileInterceptor("file", { ...options }))'],
			["limits in a variable", '@UseInterceptors(FileInterceptor("file", { limits }))'],
			["an interceptor held by a name", "@UseInterceptors(AvatarUpload)"],
			["a decorator the file does not explain", "@AvatarUpload()"]
		])("reports no missing size limit for %s", (_, decorator) => {
			expect.assertions(1);

			expect(lint(receiving("", decorator)).messages).toStrictEqual([]);
		});

		it.each([
			["pipe options in a variable", "new ParseFilePipe(options)"],
			["validators in a variable", "new ParseFilePipe({ validators })"],
			["a spread of validators", "new ParseFilePipe({ validators: [...validators] })"],
			["a pipe held by a name", "imagePipe"],
			["a pipe a function returns", "imagePipe()"],
			["a builder held by a variable", "builder.build()"]
		])("reports neither the size nor the type for %s", (_, pipes) => {
			expect.assertions(1);

			expect(lint(receiving(pipes, UNLIMITED), TYPE_REQUIRED).messages).toStrictEqual([]);
		});

		it("reports nothing for a controller with a base class and no interceptor", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				'@Controller("files")',
				"export class FilesController extends UploadController {",
				"\t@Post()",
				"\tupload(@UploadedFile() file: Express.Multer.File) {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when sizeLimit is reception", () => {
		it("reports a size validator without a reception limit, with its own message", () => {
			expect.assertions(1);

			expect(lint(receiving(SIZE_PIPE, UNLIMITED), RECEPTION_REQUIRED).messages).toMatchObject([
				{
					...sizeValidatedAfterReception,
					message: `\`MaxFileSizeValidator\` rejects this file only after it has been received in full. ${SET_RECEPTION_LIMIT}.`
				}
			]);
		});

		it("reports an uploaded file without any size protection", () => {
			expect.assertions(1);

			expect(lint(receiving("", UNLIMITED), RECEPTION_REQUIRED).messages).toMatchObject([
				{
					...noReceptionLimit,
					message: `No reception limit is declared for this uploaded file. ${SET_RECEPTION_LIMIT}.`
				}
			]);
		});

		it.each([
			["a listed pipe", "new AntivirusPipe()"],
			["a pipe that cannot be read", "imagePipe"]
		])("reports %s without naming a validator", (_, pipes) => {
			expect.assertions(1);

			const options = { ...RECEPTION_REQUIRED, validationPipes: ["AntivirusPipe"] };

			expect(lint(receiving(pipes, UNLIMITED), options).messages).toMatchObject([noReceptionLimit]);
		});

		it.each([
			["a reception limit", "", LIMITED],
			["a reception limit beside a size validator", SIZE_PIPE, LIMITED],
			["interceptor options that cannot be read", SIZE_PIPE, '@UseInterceptors(FileInterceptor("file", options))']
		])("accepts %s", (_, pipes, decorator) => {
			expect.assertions(1);

			expect(lint(receiving(pipes, decorator), RECEPTION_REQUIRED).messages).toStrictEqual([]);
		});
	});

	describe("when requireTypeValidation is on", () => {
		it("reports a missing type validator beside a declared size limit", () => {
			expect.assertions(1);

			expect(lint(receiving("", LIMITED), TYPE_REQUIRED).messages).toMatchObject([
				{
					...noTypeValidation,
					column: 9,
					endColumn: 24,
					line: 8,
					message:
						"No type validation is declared for this uploaded file. Add a `FileTypeValidator` to a `ParseFilePipe`."
				}
			]);
		});

		it("reports the size and the type on the same parameter", () => {
			expect.assertions(1);

			expect(lint(receiving("", UNLIMITED), TYPE_REQUIRED).messages).toMatchObject([
				noSizeLimit,
				noTypeValidation
			]);
		});

		it("reports a size validator without a type validator", () => {
			expect.assertions(1);

			expect(lint(receiving(SIZE_PIPE, UNLIMITED), TYPE_REQUIRED).messages).toMatchObject([noTypeValidation]);
		});

		it.each([
			["a FileTypeValidator in a ParseFilePipe", TYPE_PIPE],
			[
				"addFileTypeValidator() on the builder",
				'new ParseFilePipeBuilder().addFileTypeValidator({ fileType: "image/png" }).build()'
			]
		])("accepts %s", (_, pipes) => {
			expect.assertions(1);

			expect(lint(receiving(pipes, LIMITED), TYPE_REQUIRED).messages).toStrictEqual([]);
		});
	});

	describe("when requireTypeValidation is off", () => {
		it("accepts a size limit without a type validator", () => {
			expect.assertions(1);

			expect(lint(receiving("", LIMITED)).messages).toStrictEqual([]);
		});
	});

	describe("when a name is configured", () => {
		it.each([
			["an instance of a listed pipe", "new AntivirusPipe()"],
			["a listed pipe by its class", "AntivirusPipe"],
			["a listed validator in a ParseFilePipe", "new ParseFilePipe({ validators: [new AntivirusPipe()] })"]
		])("accepts %s for the size and the type", (_, pipes) => {
			expect.assertions(1);

			const options = { ...TYPE_REQUIRED, validationPipes: ["AntivirusPipe"] };

			expect(lint(receiving(pipes, UNLIMITED), options).messages).toStrictEqual([]);
		});

		it("accepts a parameter under a listed decorator for the size and the type", () => {
			expect.assertions(1);

			const code = controller({ decorators: [UNLIMITED], parameters: "@ValidatedFile() file: unknown" });
			const options = { ...TYPE_REQUIRED, validationDecorators: ["ValidatedFile"] };

			expect(lint(code, options).messages).toStrictEqual([]);
		});

		it("reports a parameter under a listed decorator that lacks a required reception limit", () => {
			expect.assertions(1);

			const code = controller({ decorators: [UNLIMITED], parameters: "@ValidatedFile() file: unknown" });
			const options = { ...RECEPTION_REQUIRED, validationDecorators: ["ValidatedFile"] };

			expect(lint(code, options).messages).toMatchObject([{ ...noReceptionLimit, column: 9, endColumn: 25 }]);
		});

		it("still reports a pipe that is not listed", () => {
			expect.assertions(1);

			const options = { validationPipes: ["AntivirusPipe"] };

			expect(lint(receiving("new ImagePipe()", UNLIMITED), options).messages).toMatchObject([noSizeLimit]);
		});
	});

	describe("when the parameter is not an uploaded file of a controller handler", () => {
		it("reports nothing for a method without an HTTP method decorator", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				'@Controller("files")',
				"export class FilesController {",
				"\tupload(@UploadedFile() file: Express.Multer.File) {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("reports nothing for a class without @Controller", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				"export class FilesController {",
				"\t@Post()",
				"\tupload(@UploadedFile() file: Express.Multer.File) {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("reports nothing for a same-named decorator of another package", () => {
			expect.assertions(1);

			const code = lines(
				'import { Controller, Post } from "@nestjs/common";',
				'import { UploadedFile } from "uploads";',
				"",
				'@Controller("files")',
				"export class FilesController {",
				"\t@Post()",
				"\tupload(@UploadedFile() file: unknown) {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["an uploaded file without a size protection", receiving("", UNLIMITED)],
			["a ParseFilePipe without a validator", receiving("new ParseFilePipe()", UNLIMITED)]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("require-uploaded-file-validation", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["a reception limit", receiving("", LIMITED)],
			["a size validator", receiving(SIZE_PIPE, UNLIMITED)],
			[
				"interceptor options that cannot be read",
				receiving("", '@UseInterceptors(FileInterceptor("file", options))')
			]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("require-uploaded-file-validation", code)).toStrictEqual({ output: code, status: 0 });
		});

		it("reports a size validator without a reception limit under sizeLimit reception", () => {
			expect.assertions(1);

			const result = lintWithOxlint("require-uploaded-file-validation", receiving(SIZE_PIPE, UNLIMITED), [
				RECEPTION_REQUIRED
			]);

			expect(result.status).not.toBe(0);
		});

		it("accepts a listed pipe under requireTypeValidation", () => {
			expect.assertions(1);

			const code = receiving("new AntivirusPipe()", UNLIMITED);
			const result = lintWithOxlint("require-uploaded-file-validation", code, [
				{ requireTypeValidation: true, validationPipes: ["AntivirusPipe"] }
			]);

			expect(result).toStrictEqual({ output: code, status: 0 });
		});
	});
});
