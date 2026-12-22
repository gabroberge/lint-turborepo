import type { Context } from "@oxlint/plugins";

import { loadedTypescript } from "../workspace/loaded-typescript";
import { sharedWorkspace } from "../workspace/shared-workspace";
import type { ModuleIndex } from "./module-index";
import { programModuleIndex } from "./program-module-index";

export interface LintedModuleIndex {
	/** The linted file as the program names it, which is the `file` of the tokens it declares. */
	file: string;
	index: ModuleIndex;
}

/**
 * The module index of the project that holds the file a rule is linting,
 * with the text being linted, so that an unsaved edit of the file is in it.
 * `null` when no TypeScript project holds the file: a rule then has nothing
 * to say beyond what the file shows. TypeScript loads on the first call.
 */
export function lintedModuleIndex(context: Context): LintedModuleIndex | null {
	const program = sharedWorkspace().program(context.filename, context.sourceCode.text);
	const sourceFile = program?.getSourceFile(context.filename);
	if (program === null || sourceFile === undefined) {
		return null;
	}

	return { file: sourceFile.fileName, index: programModuleIndex(loadedTypescript(), program) };
}
