import type { Context } from "@oxlint/plugins";
import type { Program, SourceFile } from "typescript";

let offered: Program | undefined;

/** The source the linter's program holds for a file, `undefined` when no program is offered or it lacks the file. */
export function linterSource(filename: string): SourceFile | undefined {
	return offered?.getSourceFile(filename);
}

/**
 * Runs `read` with the program of a linter that built one for the linted
 * file, so that the sources read meanwhile are the ones that program already
 * parsed. Synchronous: the program is forgotten when `read` returns.
 */
export function withLinterSources<Result>(context: Context, read: () => Result): Result {
	const services = context.sourceCode.parserServices as { program?: Program | null } | undefined;
	offered = services?.program ?? undefined;

	try {
		return read();
	} finally {
		offered = undefined;
	}
}
