import type ts from "typescript";

import type { WorkspaceFiles } from "../files/workspace-files";
import type { TypeScript } from "../typescript/type-script";
import { parseSourceFile } from "./parse-source-file";
import { parsingKey } from "./parsing-key";

export interface DependencySourceFiles {
	/**
	 * What reads the dependencies of a project compiled by `typescript` with
	 * `options`, from `files`. Two projects get the same source file for a
	 * declaration file when their options parse and bind it the same way, and
	 * each its own otherwise. Any other file is never shared.
	 */
	reader: (typescript: TypeScript, options: ts.CompilerOptions, files: WorkspaceFiles) => DependencyReader;
}

/** The source file of a dependency, as the compiler host of a project gives it. `undefined` when the file does not exist. */
type DependencyReader = (
	fileName: string,
	languageVersion: ts.CreateSourceFileOptions | ts.ScriptTarget
) => ts.SourceFile | undefined;

type SourceFiles = Map<string, ts.SourceFile | undefined>;

const DECLARATION_FILE = /\.d\.[cm]?ts$/u;

/**
 * The source files of the dependencies of the projects of a workspace, each
 * parsed once and kept: dependencies change with an install, not with an
 * edit.
 */
export function dependencySourceFiles(): DependencySourceFiles {
	const shared: SourceFiles = new Map();

	return {
		reader(typescript, options, files) {
			const optionsKey = parsingKey(typescript, options);
			const own: SourceFiles = new Map();

			return (fileName, languageVersion) => {
				const parse = (): ts.SourceFile | undefined =>
					parseSourceFile(typescript, files, fileName, languageVersion);

				if (!DECLARATION_FILE.test(fileName)) {
					return parsedOnce(own, fileName, parse);
				}

				return parsedOnce(shared, `${fileName}|${String(moduleFormat(languageVersion))}|${optionsKey}`, parse);
			};
		}
	};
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
