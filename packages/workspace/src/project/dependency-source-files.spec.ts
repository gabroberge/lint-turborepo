import { withTemporaryDirectory, writeFileLater } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import type { WorkspaceFiles } from "../files/workspace-files";
import { workspaceFiles } from "../files/workspace-files";
import type { DependencySourceFiles } from "./dependency-source-files";
import { dependencySourceFiles } from "./dependency-source-files";

const LIBRARY_TEXT = "export declare const library: number;";
const LIBRARY = {
	"node_modules/library/index.d.ts": LIBRARY_TEXT,
	"node_modules/library/index.js": "export const library = 1;"
};
const OPTIONS: ts.CompilerOptions = { target: ts.ScriptTarget.ES2022 };

interface Library {
	dependencies: DependencySourceFiles;
	/** The declaration file of the library. */
	file: string;
	files: WorkspaceFiles;
	/** The script the library runs, which is not a declaration file. */
	script: string;
}

/** The source file a project compiled with `options` gets for the library, parsed as a module of `format`. */
function read(
	{ dependencies, file, files }: Library,
	options: ts.CompilerOptions,
	format?: ts.ResolutionMode
): ts.SourceFile | undefined {
	return dependencies
		.reader(ts, options, files)
		.sourceFile(file, { impliedNodeFormat: format, languageVersion: ts.ScriptTarget.ES2022 });
}

/** Run `run` with the dependencies of a workspace, and a library installed in a new directory. */
function withLibrary<Result>(run: (library: Library) => Result): Result {
	return withTemporaryDirectory(tmpdir(), LIBRARY, (directory) =>
		run({
			dependencies: dependencySourceFiles(),
			file: `${directory}/node_modules/library/index.d.ts`,
			files: workspaceFiles(0),
			script: `${directory}/node_modules/library/index.js`
		})
	);
}

describe(dependencySourceFiles, () => {
	describe("reader", () => {
		it("parses a dependency from its file", () => {
			expect.assertions(1);

			expect(withLibrary((library) => read(library, OPTIONS)?.text)).toBe(LIBRARY_TEXT);
		});

		it("gives nothing for a file that does not exist", () => {
			expect.assertions(1);

			const sourceFile = withLibrary((library) =>
				read({ ...library, file: "/missing/node_modules/a.d.ts" }, OPTIONS)
			);

			expect(sourceFile).toBeUndefined();
		});

		it("gives two projects with the same options the same source file", () => {
			expect.assertions(1);

			const shared = withLibrary((library) => read(library, OPTIONS) === read(library, { ...OPTIONS }));

			expect(shared).toBe(true);
		});

		it("gives the same source file to projects whose options differ in what they check", () => {
			expect.assertions(1);

			const shared = withLibrary(
				(library) =>
					read(library, OPTIONS) === read(library, { ...OPTIONS, paths: { a: ["./a"] }, strict: true })
			);

			expect(shared).toBe(true);
		});

		it.each<[string, ts.CompilerOptions]>([
			["another target", { target: ts.ScriptTarget.ES2023 }],
			["another module format", { ...OPTIONS, module: ts.ModuleKind.NodeNext }],
			["another module detection", { ...OPTIONS, moduleDetection: ts.ModuleDetectionKind.Force }]
		])("gives its own source file to a project compiled with %s", (_name, options) => {
			expect.assertions(1);

			const shared = withLibrary((library) => read(library, OPTIONS) === read(library, options));

			expect(shared).toBe(false);
		});

		it("gives its own source file to a project that reads the file as another module format", () => {
			expect.assertions(1);

			const shared = withLibrary(
				(library) =>
					read(library, OPTIONS, ts.ModuleKind.ESNext) === read(library, OPTIONS, ts.ModuleKind.CommonJS)
			);

			expect(shared).toBe(false);
		});

		it("gives each project its own source file for a dependency that is not a declaration file", () => {
			expect.assertions(1);

			const shared = withLibrary((library) => {
				const script = { ...library, file: library.script };

				return read(script, OPTIONS) === read(script, OPTIONS);
			});

			expect(shared).toBe(false);
		});

		it("gives a project the same source file each time for a dependency that is not a declaration file", () => {
			expect.assertions(1);

			const same = withLibrary(({ dependencies, files, script }) => {
				const reader = dependencies.reader(ts, OPTIONS, files);

				return (
					reader.sourceFile(script, ts.ScriptTarget.ES2022) ===
					reader.sourceFile(script, ts.ScriptTarget.ES2022)
				);
			});

			expect(same).toBe(true);
		});

		it("keeps a dependency whatever happens to its file", () => {
			expect.assertions(1);

			const text = withLibrary((library) => {
				read(library, OPTIONS);
				library.files.lint(library.file, "export declare const library: string;");

				return read(library, { ...OPTIONS })?.text;
			});

			expect(text).toBe(LIBRARY_TEXT);
		});

		it("shares nothing with the dependencies of another workspace", () => {
			expect.assertions(1);

			const shared = withLibrary(
				(library) =>
					read(library, OPTIONS) === read({ ...library, dependencies: dependencySourceFiles() }, OPTIONS)
			);

			expect(shared).toBe(false);
		});
	});

	describe("release", () => {
		it("keeps the source files the reader got, the same ones for the next reader", () => {
			expect.assertions(1);

			const kept = withLibrary(({ dependencies, file, files }) => {
				const reader = dependencies.reader(ts, OPTIONS, files);
				const sourceFile = reader.sourceFile(file, ts.ScriptTarget.ES2022);

				reader.release();

				return dependencies.reader(ts, OPTIONS, files).sourceFile(file, ts.ScriptTarget.ES2022) === sourceFile;
			});

			expect(kept).toBe(true);
		});
	});

	describe("forgetUnused", () => {
		it("keeps a source file that a reader in use got", () => {
			expect.assertions(1);

			const kept = withLibrary(({ dependencies, file, files }) => {
				const released = dependencies.reader(ts, OPTIONS, files);
				const inUse = dependencies.reader(ts, OPTIONS, files);
				const sourceFile = released.sourceFile(file, ts.ScriptTarget.ES2022);

				inUse.sourceFile(file, ts.ScriptTarget.ES2022);
				released.release();
				dependencies.forgetUnused();

				return [
					inUse.sourceFile(file, ts.ScriptTarget.ES2022) === sourceFile,
					dependencies.reader(ts, OPTIONS, files).sourceFile(file, ts.ScriptTarget.ES2022) === sourceFile
				];
			});

			expect(kept).toStrictEqual([true, true]);
		});

		it("drops a source file that only released readers got", () => {
			expect.assertions(1);

			const kept = withLibrary(({ dependencies, file, files }) => {
				const first = dependencies.reader(ts, OPTIONS, files);
				const second = dependencies.reader(ts, OPTIONS, files);
				const sourceFile = first.sourceFile(file, ts.ScriptTarget.ES2022);

				second.sourceFile(file, ts.ScriptTarget.ES2022);
				first.release();
				second.release();
				dependencies.forgetUnused();

				return dependencies.reader(ts, OPTIONS, files).sourceFile(file, ts.ScriptTarget.ES2022) === sourceFile;
			});

			expect(kept).toBe(false);
		});

		it("drops a source file that a reader in use never asked for", () => {
			expect.assertions(1);

			const kept = withLibrary(({ dependencies, file, files }) => {
				const released = dependencies.reader(ts, OPTIONS, files);
				const sourceFile = released.sourceFile(file, ts.ScriptTarget.ES2022);

				dependencies.reader(ts, OPTIONS, files);
				released.release();
				dependencies.forgetUnused();

				return dependencies.reader(ts, OPTIONS, files).sourceFile(file, ts.ScriptTarget.ES2022) === sourceFile;
			});

			expect(kept).toBe(false);
		});

		it("makes the next reader read the file as it is now", () => {
			expect.assertions(1);

			const text = withLibrary(({ dependencies, file, files }) => {
				const reader = dependencies.reader(ts, OPTIONS, files);

				reader.sourceFile(file, ts.ScriptTarget.ES2022);
				reader.release();
				dependencies.forgetUnused();
				writeFileLater(file, "export declare const library: string;");

				return dependencies.reader(ts, OPTIONS, files).sourceFile(file, ts.ScriptTarget.ES2022)?.text;
			});

			expect(text).toBe("export declare const library: string;");
		});
	});
});
