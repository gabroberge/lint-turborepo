import type ts from "typescript";

import type { WorkspaceFiles } from "../files/workspace-files";
import type { TypeScript } from "../typescript/type-script";
import { parseSourceFile } from "./parse-source-file";
import { parsingKey } from "./parsing-key";

export interface DependencySourceFiles {
	/**
	 * Drop the shared source files that no reader still in use ever got. A
	 * reader is in use until it is released. Nothing else drops a shared
	 * source file: releasing a reader does not.
	 */
	forgetUnused: () => void;
	/**
	 * What reads the dependencies of a project compiled by `typescript` with
	 * `options`, from `files`. Two projects get the same source file for a
	 * declaration file when their options parse and bind it the same way, and
	 * each its own otherwise. Any other file is never shared.
	 */
	reader: (typescript: TypeScript, options: ts.CompilerOptions, files: WorkspaceFiles) => DependencyReader;
}

interface DependencyReader {
	/**
	 * Say that the reader is no longer in use. The shared source files it got
	 * stay, for the next reader that asks for them.
	 */
	release: () => void;
	/** The source file of a dependency, as the compiler host of a project gives it. `undefined` when the file does not exist. */
	sourceFile: (
		fileName: string,
		languageVersion: ts.CreateSourceFileOptions | ts.ScriptTarget
	) => ts.SourceFile | undefined;
}

type SourceFiles = Map<string, ts.SourceFile | undefined>;

const DECLARATION_FILE = /\.d\.[cm]?ts$/u;

/**
 * The source files of the dependencies of the projects of a workspace, each
 * parsed once and kept, whatever becomes of the projects that read it:
 * dependencies change with an install, not with an edit.
 */
export function dependencySourceFiles(): DependencySourceFiles {
	const shared: SourceFiles = new Map();
	const inUse = new Set<SourceFiles>();

	return {
		forgetUnused() {
			for (const key of shared.keys()) {
				if (!gotByOneOf(inUse, key)) {
					shared.delete(key);
				}
			}
		},
		reader(typescript, options, files) {
			const optionsKey = parsingKey(typescript, options);
			const own: SourceFiles = new Map();
			const got: SourceFiles = new Map();

			inUse.add(got);

			return {
				release() {
					inUse.delete(got);
				},
				sourceFile(fileName, languageVersion) {
					const parse = (): ts.SourceFile | undefined =>
						parseSourceFile(typescript, files, fileName, languageVersion);

					if (!DECLARATION_FILE.test(fileName)) {
						return parsedOnce(own, fileName, parse);
					}

					const key = `${fileName}|${String(moduleFormat(languageVersion))}|${optionsKey}`;

					if (!got.has(key)) {
						got.set(key, parsedOnce(shared, key, parse));
					}

					return got.get(key);
				}
			};
		}
	};
}

/** Whether one of the `readers` got the shared source file kept under `key`. */
function gotByOneOf(readers: ReadonlySet<SourceFiles>, key: string): boolean {
	for (const got of readers) {
		if (got.has(key)) {
			return true;
		}
	}

	return false;
}

/** The module format the compiler found for a file, which decides how its imports are read. */
function moduleFormat(languageVersion: ts.CreateSourceFileOptions | ts.ScriptTarget): ts.ResolutionMode {
	if (typeof languageVersion === "object") {
		return languageVersion.impliedNodeFormat;
	}

	return undefined;
}

/** What `sourceFiles` has under `key`, parsed the first time it is asked for. */
function parsedOnce(
	sourceFiles: SourceFiles,
	key: string,
	parse: () => ts.SourceFile | undefined
): ts.SourceFile | undefined {
	if (!sourceFiles.has(key)) {
		sourceFiles.set(key, parse());
	}

	return sourceFiles.get(key);
}
