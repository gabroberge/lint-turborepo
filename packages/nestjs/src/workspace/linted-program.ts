import type { Context } from "@oxlint/plugins";
import { isAbsolute } from "node:path";
import type { Program, SourceFile } from "typescript";

import { sharedWorkspace } from "./shared-workspace";

export interface LintedProgram {
	program: Program;
	/** The linted file in the program, with the text being linted. */
	sourceFile: SourceFile;
}

/**
 * The program of the TypeScript project that holds the file a rule is
 * linting, with the text being linted, so that an unsaved edit of the file
 * is in it, and the positions of the linted nodes are those of `sourceFile`.
 * `null` when no project holds the file. So it is for text linted under a
 * name that is not an absolute path, such as `<input>`, which is no file of
 * a project. TypeScript loads on the first call for a file that may be in one.
 */
export function lintedProgram(context: Context): LintedProgram | null {
	if (!isAbsolute(context.filename)) {
		return null;
	}

	const program = linterProgram(context) ?? sharedWorkspace().program(context.filename, context.sourceCode.text);
	const sourceFile = program?.getSourceFile(context.filename);
	if (program === null || sourceFile === undefined) {
		return null;
	}

	return { program, sourceFile };
}

/** The program of a linter that built one for the file, which is then the one every rule and plugin shares. */
function linterProgram(context: Context): Program | undefined {
	const services = context.sourceCode.parserServices as { program?: Program | null } | undefined;

	return services?.program ?? undefined;
}
