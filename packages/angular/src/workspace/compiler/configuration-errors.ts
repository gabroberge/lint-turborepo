import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

/**
 * TypeScript's errors for a tsconfig file that lists no file: such a file is
 * a valid project without files of its own, as one that only references
 * other projects.
 */
const NO_FILE_CODES = new Set([18_002, 18_003]);

/** The messages of the errors that make a tsconfig file unusable, each on one line. */
export function configurationErrors(diagnostics: readonly ts.Diagnostic[]): string[] {
	const { ts } = angularCompiler();

	return diagnostics
		.filter(
			(diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error && !NO_FILE_CODES.has(diagnostic.code)
		)
		.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, " "));
}
