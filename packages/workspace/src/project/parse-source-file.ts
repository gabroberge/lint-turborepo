import type ts from "typescript";

import type { WorkspaceFiles } from "../files/workspace-files";
import type { TypeScript } from "../typescript/type-script";

/** The source file of `fileName`, parsed from the text the workspace has for it. `undefined` when it has none. */
export function parseSourceFile(
	typescript: TypeScript,
	files: WorkspaceFiles,
	fileName: string,
	languageVersion: ts.CreateSourceFileOptions | ts.ScriptTarget
): ts.SourceFile | undefined {
	const text = files.text(fileName);
	if (text === undefined) {
		return undefined;
	}

	return typescript.createSourceFile(fileName, text, languageVersion, true);
}
