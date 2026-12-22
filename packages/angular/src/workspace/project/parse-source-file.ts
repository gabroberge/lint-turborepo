import type ts from "typescript";

import { angularCompiler } from "../compiler/angular-compiler";
import type { WorkspaceFiles } from "../files/workspace-files";

/** The source file of `fileName`, parsed from the text the workspace has for it. `undefined` when it has none. */
export function parseSourceFile(
	files: WorkspaceFiles,
	fileName: string,
	languageVersion: ts.CreateSourceFileOptions | ts.ScriptTarget
): ts.SourceFile | undefined {
	const text = files.text(fileName);
	if (text === undefined) {
		return undefined;
	}

	return angularCompiler().ts.createSourceFile(fileName, text, languageVersion, true);
}
