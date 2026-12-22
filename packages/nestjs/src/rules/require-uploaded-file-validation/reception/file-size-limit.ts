import { importedValue, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { Evidence } from "../evidence/evidence";
import { optionValue } from "../option/option-value";

const PLATFORM_EXPRESS = "@nestjs/platform-express";

/** The position of the Multer options among the arguments of each interceptor that receives files. */
const OPTIONS_INDEX: ReadonlyMap<string, number> = new Map([
	["AnyFilesInterceptor", 0],
	["FileFieldsInterceptor", 1],
	["FileInterceptor", 1],
	["FilesInterceptor", 2]
]);

/**
 * What a Multer interceptor call shows about `limits.fileSize`, the limit
 * Multer applies while it receives a file: `FileInterceptor()`,
 * `FilesInterceptor()`, `FileFieldsInterceptor()` or `AnyFilesInterceptor()`
 * bound to its value import from `@nestjs/platform-express`. `null` for any
 * other expression.
 *
 * Resolves names in scope: call it while visiting.
 */
export function fileSizeLimit(sourceCode: SourceCode, expression: ESTree.Expression): Evidence | null {
	const call = unwrapExpression(expression);
	if (call.type !== "CallExpression") {
		return null;
	}

	const optionsIndex = multerOptionsIndex(sourceCode, call);
	if (optionsIndex === null) {
		return null;
	}

	const leading = call.arguments.slice(0, optionsIndex);
	if (leading.some((argument) => argument.type === "SpreadElement")) {
		return "unknown";
	}

	const limits = optionValue(call.arguments[optionsIndex], "limits");
	if (typeof limits === "string") {
		return limits;
	}

	const fileSize = optionValue(limits, "fileSize");
	if (typeof fileSize === "string") {
		return fileSize;
	}

	return "declared";
}

function multerOptionsIndex(sourceCode: SourceCode, call: ESTree.CallExpression): number | null {
	const imported = importedValue(sourceCode, unwrapExpression(call.callee));
	if (imported?.source !== PLATFORM_EXPRESS) {
		return null;
	}

	return OPTIONS_INDEX.get(imported.name) ?? null;
}
