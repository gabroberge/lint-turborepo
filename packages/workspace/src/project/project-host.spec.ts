import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import type { WorkspaceFiles } from "../files/workspace-files";
import { workspaceFiles } from "../files/workspace-files";
import type { DependencySourceFiles } from "./dependency-source-files";
import { dependencySourceFiles } from "./dependency-source-files";
import type { ProjectHost } from "./project-host";
import { projectHost } from "./project-host";

const FILES = {
	"card.html": "<p></p>",
	"card.ts": "export const card = 1;",
	"node_modules/library/index.d.ts": "export declare const library: number;"
};

interface Project {
	dependencies: DependencySourceFiles;
	directory: string;
	files: WorkspaceFiles;
	host: ProjectHost;
}

/** The source file the host gives the compiler for `file`. */
function sourceFile(host: ProjectHost, file: string): ts.SourceFile | undefined {
	return host.compilerHost.getSourceFile(file, ts.ScriptTarget.ES2023);
}

/** Run `run` with a host over a new directory holding the card files. */
function withHost<Result>(run: (project: Project) => Result): Result {
	return withTemporaryDirectory(tmpdir(), FILES, (directory) => {
		const files = workspaceFiles(0);
		const dependencies = dependencySourceFiles();

		return run({ dependencies, directory, files, host: projectHost(ts, {}, files, dependencies) });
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

	describe("another host over the same dependencies", () => {
		it("gets the same source file for a dependency", () => {
			expect.assertions(1);

			const shared = withHost(({ dependencies, directory, files, host }) => {
				const library = `${directory}/node_modules/library/index.d.ts`;
				const other = projectHost(ts, { strict: true }, files, dependencies);

				return sourceFile(host, library) === sourceFile(other, library);
			});

			expect(shared).toBe(true);
		});

		it("gets its own source file for a dependency its options parse another way", () => {
			expect.assertions(1);

			const shared = withHost(({ dependencies, directory, files, host }) => {
				const library = `${directory}/node_modules/library/index.d.ts`;
				const other = projectHost(ts, { target: ts.ScriptTarget.ES2022 }, files, dependencies);

				return sourceFile(host, library) === sourceFile(other, library);
			});

			expect(shared).toBe(false);
		});

		it("gets its own source file for a file of the project", () => {
			expect.assertions(1);

			const shared = withHost(({ dependencies, directory, files, host }) => {
				const other = projectHost(ts, {}, files, dependencies);

				return sourceFile(host, `${directory}/card.ts`) === sourceFile(other, `${directory}/card.ts`);
			});

			expect(shared).toBe(false);
		});
	});

	describe("release", () => {
		it("leaves the dependencies the host read to the next host", () => {
			expect.assertions(1);

			const sourceFiles = withHost(({ dependencies, directory, files, host }) => {
				const library = `${directory}/node_modules/library/index.d.ts`;
				const first = sourceFile(host, library);

				host.release();

				return [first, sourceFile(projectHost(ts, {}, files, dependencies), library)];
			});

			expect(sourceFiles[0]).toBe(sourceFiles[1]);
		});

		it("makes the dependencies only the host read unused", () => {
			expect.assertions(1);

			const sourceFiles = withHost(({ dependencies, directory, files, host }) => {
				const library = `${directory}/node_modules/library/index.d.ts`;
				const first = sourceFile(host, library);

				host.release();
				dependencies.forgetUnused();

				return [first, sourceFile(projectHost(ts, {}, files, dependencies), library)];
			});

			expect(sourceFiles[0]).not.toBe(sourceFiles[1]);
		});

		it("leaves in use the dependencies another host read too", () => {
			expect.assertions(1);

			const sourceFiles = withHost(({ dependencies, directory, files, host }) => {
				const library = `${directory}/node_modules/library/index.d.ts`;
				const other = projectHost(ts, {}, files, dependencies);
				const first = sourceFile(other, library);

				sourceFile(host, library);
				host.release();
				dependencies.forgetUnused();

				return [first, sourceFile(projectHost(ts, {}, files, dependencies), library)];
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
