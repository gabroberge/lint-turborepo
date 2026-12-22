/**
 * Require the protections of an uploaded file to be declared. Checked on the
 * parameters of the HTTP handlers of a `@Controller` class decorated with
 * `@UploadedFile()` or `@UploadedFiles()` of `@nestjs/common`.
 *
 * Three protections are told apart:
 * - the reception limit: `limits.fileSize` in the options of a Multer
 *   interceptor of `@nestjs/platform-express` that `@UseInterceptors()`
 *   applies to the handler or to its class;
 * - the size validation: `MaxFileSizeValidator` in the `validators` of a
 *   `ParseFilePipe`, or `addMaxSizeValidator()` on a `ParseFilePipeBuilder`;
 * - the type validation: `FileTypeValidator`, or `addFileTypeValidator()`.
 *
 * A size protection is always required: either one with `sizeLimit: "any"`,
 * the reception limit with `sizeLimit: "reception"`. The type validation is
 * required with `requireTypeValidation`. Each missing protection has its own
 * report.
 *
 * The rule checks that a protection is declared, not that its limit is
 * sensible nor what a validator inspects. A protection that may be there
 * through something the file does not show counts as present: options or
 * validators held by a variable or a spread, a pipe that is a variable, an
 * imported name or a call, and, when no Multer interceptor is found, a
 * decorator that is not a NestJS import, an interceptor that is neither a
 * Multer call nor a `new` expression, or a base class.
 *
 * `validationPipes` lists the pipe and validator classes, and
 * `validationDecorators` the parameter decorators, that count as validating
 * size and type. They never count as a reception limit.
 *
 * Deliberate limitations:
 * - Limits set in `MulterModule.register()` or by a global interceptor are
 *   not seen.
 * - A `fileFilter` in the Multer options is not read as a type validation.
 * - Fastify uploads are not covered.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

const SET_RECEPTION_LIMIT = "Set `limits.fileSize` on the interceptor to bound what is received";

const NAMES = {
	items: {
		type: "string"
	},
	type: "array",
	uniqueItems: true
};

export const requireUploadedFileValidationRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "warn",
	meta: {
		defaultOptions: [
			{
				requireTypeValidation: false,
				sizeLimit: "any",
				validationDecorators: [],
				validationPipes: []
			}
		],
		docs: {
			description: "Require a size limit, and optionally a type validation, on uploaded files.",
			recommended: false
		},
		messages: {
			noReceptionLimit: `No reception limit is declared for this uploaded file. ${SET_RECEPTION_LIMIT}.`,
			noSizeLimit: `No size limit is declared for this uploaded file. ${SET_RECEPTION_LIMIT}, or add a \`MaxFileSizeValidator\` to reject it after reception.`,
			noTypeValidation:
				"No type validation is declared for this uploaded file. Add a `FileTypeValidator` to a `ParseFilePipe`.",
			sizeValidatedAfterReception: `\`MaxFileSizeValidator\` rejects this file only after it has been received in full. ${SET_RECEPTION_LIMIT}.`
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					requireTypeValidation: {
						type: "boolean"
					},
					sizeLimit: {
						enum: ["any", "reception"]
					},
					validationDecorators: NAMES,
					validationPipes: NAMES
				},
				type: "object"
			}
		],
		type: "suggestion"
	},
	name: "require-uploaded-file-validation"
};
