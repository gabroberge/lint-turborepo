import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import type ts from "typescript";
import { describe, expect, it } from "vitest";

import { angularCompiler } from "../compiler/angular-compiler";
import type { WorkspaceFiles } from "../files/workspace-files";
import { workspaceFiles } from "../files/workspace-files";
import type { ProjectHost } from "./project-host";
import { projectHost } from "./project-host";

const FILES = {
	"card.html": "<p></p>",
	"card.ts": "export const card = 1;",
	"node_modules/library/index.d.ts": "export declare const library: number;"
};

interface Project {
	directory: string;
	files: WorkspaceFiles;
	host: ProjectHost;
}

/** The source file the host gives the compiler for `file`. */
function sourceFile(host: ProjectHost, file: string): ts.SourceFile | undefined {
	return host.compilerHost.getSourceFile(file, angularCompiler().ts.ScriptTarget.ES2023);
}

/** Run `run` with a host over a new directory holding the card files. */
function withHost<Result>(run: (project: Project) => Result): Result {
	return withTemporaryDirectory(tmpdir(), FILES, (directory) => {
		const files = workspaceFiles(0);

		return run({ directory, files, host: projectHost({}, files) });
	});
}

describe(projectHost, () => {
	describe("source files", () => {
		it("parses a file with the text of the workspace", () => {
			expect.assertions(1);

			const text = withHost(({ directory, files, host }) => {
				files.lint(`${directory}/card.ts`, "export const card = 2;");

				return sourceFile(host, `${directory}/card.ts`)?.text;
			});

			expect(text).toBe("export const card = 2;");
		});

		it("gives the same source file while its text does not change", () => {
			expect.assertions(1);

			const sourceFiles = withHost(({ directory, host }) => {
				const first = sourceFile(host, `${directory}/card.ts`);
				host.forgetChangedFiles();

				return [first, sourceFile(host, `${directory}/card.ts`)];
			});

			expect(sourceFiles[0]).toBe(sourceFiles[1]);
		});

		it("parses a file again once its text changed", () => {
			expect.assertions(1);

			const sourceFiles = withHost(({ directory, files, host }) => {
				const first = sourceFile(host, `${directory}/card.ts`);
				files.lint(`${directory}/card.ts`, "export const card = 2;");
				host.forgetChangedFiles();

				return [first, sourceFile(host, `${directory}/card.ts`)];
			});

			expect(sourceFiles[0]).not.toBe(sourceFiles[1]);
		});

		it("gives nothing for a file that does not exist", () => {
			expect.assertions(1);

			expect(withHost(({ directory, host }) => sourceFile(host, `${directory}/missing.ts`))).toBeUndefined();
		});

		it("keeps a dependency whatever happens to its file", () => {
			expect.assertions(1);

			const sourceFiles = withHost(({ directory, files, host }) => {
				const library = `${directory}/node_modules/library/index.d.ts`;
				const first = sourceFile(host, library);
				files.lint(library, "export declare const library: string;");
				host.forgetChangedFiles();

				return [first, sourceFile(host, library)];
			});

			expect(sourceFiles[0]).toBe(sourceFiles[1]);
		});
	});

	describe("resources", () => {
		it("reads a resource with the text of the workspace", () => {
			expect.assertions(1);

			const text = withHost(({ directory, files, host }) => {
				files.lint(`${directory}/card.html`, "<b></b>");

				return host.compilerHost.readResource(`${directory}/card.html`);
			});

			expect(text).toBe("<b></b>");
		});

		it("reads a resource that does not exist as empty", () => {
			expect.assertions(1);

			expect(withHost(({ directory, host }) => host.compilerHost.readResource(`${directory}/missing.html`))).toBe(
				""
			);
		});

		it("tells the compiler which resources changed since it read them", () => {
			expect.assertions(1);

			const modified = withHost(({ directory, files, host }) => {
				host.compilerHost.readResource(`${directory}/card.html`);
				sourceFile(host, `${directory}/card.ts`);
				files.lint(`${directory}/card.html`, "<b></b>");
				files.lint(`${directory}/card.ts`, "export const card = 2;");
				host.forgetChangedFiles();

				return [...host.compilerHost.getModifiedResourceFiles()].map((file) => file.slice(directory.length));
			});

			expect(modified).toStrictEqual(["/card.html"]);
		});
	});

	describe("forgetChangedFiles", () => {
		it("gives false while nothing the compiler read changed", () => {
			expect.assertions(1);

			const changed = withHost(({ directory, files, host }) => {
				sourceFile(host, `${directory}/card.ts`);
				files.lint(`${directory}/card.html`, "<b></b>");

				return host.forgetChangedFiles();
			});

			expect(changed).toBe(false);
		});

		it("gives true once, when a file the compiler read changed", () => {
			expect.assertions(1);

			const changed = withHost(({ directory, files, host }) => {
				sourceFile(host, `${directory}/card.ts`);
				files.lint(`${directory}/card.ts`, "export const card = 2;");
				const first = host.forgetChangedFiles();
				sourceFile(host, `${directory}/card.ts`);

				return [first, host.forgetChangedFiles()];
			});

			expect(changed).toStrictEqual([true, false]);
		});
	});
});
