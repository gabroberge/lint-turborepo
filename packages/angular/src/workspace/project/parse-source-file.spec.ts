import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import type ts from "typescript";
import { describe, expect, it } from "vitest";

import { angularCompiler } from "../compiler/angular-compiler";
import type { WorkspaceFiles } from "../files/workspace-files";
import { workspaceFiles } from "../files/workspace-files";
import { parseSourceFile } from "./parse-source-file";

function parse(files: WorkspaceFiles, fileName: string): ts.SourceFile | undefined {
	return parseSourceFile(files, fileName, angularCompiler().ts.ScriptTarget.ES2023);
}

/** Run `run` with the files of a workspace, and a file holding a `card` constant. */
function withCard<Result>(run: (files: WorkspaceFiles, card: string) => Result): Result {
	return withTemporaryDirectory(tmpdir(), { "card.ts": "export const card = 1;" }, (directory) =>
		run(workspaceFiles(0), `${directory}/card.ts`)
	);
}

describe(parseSourceFile, () => {
	it("parses the file on disk", () => {
		expect.assertions(1);

		expect(withCard((files, card) => parse(files, card)?.text)).toBe("export const card = 1;");
	});

	it("parses the unsaved buffer of the file", () => {
		expect.assertions(1);

		const text = withCard((files, card) => {
			files.lint(card, "export const card = 2;");

			return parse(files, card)?.text;
		});

		expect(text).toBe("export const card = 2;");
	});

	it("names the source file after the file", () => {
		expect.assertions(1);

		expect(withCard((files, card) => parse(files, card)?.fileName === card)).toBe(true);
	});

	it("links each node to its parent, as Angular's compiler needs", () => {
		expect.assertions(1);

		const linked = withCard((files, card) => {
			const sourceFile = parse(files, card);

			return sourceFile?.statements[0]?.parent === sourceFile;
		});

		expect(linked).toBe(true);
	});

	it("gives nothing for a file that does not exist", () => {
		expect.assertions(1);

		expect(parse(workspaceFiles(0), "/missing/card.ts")).toBeUndefined();
	});
});
