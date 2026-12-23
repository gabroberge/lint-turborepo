import type ts from "typescript";

import type { WorkspaceFiles } from "../files/workspace-files";
import type { TypeScript } from "../typescript/type-script";
import type { DependencySourceFiles } from "./dependency-source-files";
import { parseSourceFile } from "./parse-source-file";
import { stampedReads } from "./stamped-reads";

/**
 * A TypeScript compiler host that also serves resources: the files a
 * compiler reads beside the source files, such as a template or a
 * stylesheet.
 */
export interface ProjectCompilerHost extends ts.CompilerHost {
	/** The resources whose text changed between the last two programs. */
	getModifiedResourceFiles: () => Set<string>;
	/** The text the workspace has for a resource, empty when it has none. */
	readResource: (fileName: string) => string;
}

export interface ProjectHost {
	compilerHost: ProjectCompilerHost;
	/**
	 * Forget the files whose text changed since the compiler read them, so
	 * the next program reads them again. Gives whether any changed.
	 */
	forgetChangedFiles: () => boolean;
	/**
	 * Say that the host is no longer in use: the dependencies only it read
	 * are then unused, and stay until they are forgotten as such. The host is
	 * not used afterwards.
	 */
	release: () => void;
}

/** What the compiler read from a file: its source file, or nothing more than its text for a resource. */
interface CompilerRead {
	resource: boolean;
	sourceFile: ts.SourceFile | undefined;
}

/**
 * The host a compiler reads a project through: the files of the
 * workspace, unsaved buffers included. It remembers what the compiler read,
 * and hands back the same source file while its text is unchanged, which is
 * what lets a program reuse the previous one. The files under
 * `node_modules` come from `dependencies`, which the projects of a
 * workspace share.
 */
export function projectHost(
	typescript: TypeScript,
	options: ts.CompilerOptions,
	files: WorkspaceFiles,
	dependencies: DependencySourceFiles
): ProjectHost {
	const reads = stampedReads<CompilerRead>(files.stamp);
	const dependency = dependencies.reader(typescript, options, files);
	let modifiedResources = new Set<string>();

	const compilerHost: ProjectCompilerHost = {
		...typescript.createCompilerHost(options),
		getModifiedResourceFiles: () => modifiedResources,
		getSourceFile(fileName, languageVersion) {
			if (fileName.includes("/node_modules/")) {
				return dependency.sourceFile(fileName, languageVersion);
			}

			const known = reads.get(fileName);
			if (known !== undefined) {
				return known.sourceFile;
			}

			const sourceFile = parseSourceFile(typescript, files, fileName, languageVersion);
			reads.set(fileName, { resource: false, sourceFile });

			return sourceFile;
		},
		readFile: (fileName) => files.text(fileName),
		readResource(fileName) {
			reads.set(fileName, { resource: true, sourceFile: undefined });

			return files.text(fileName) ?? "";
		}
	};

	return {
		compilerHost,
		forgetChangedFiles() {
			const forgotten = reads.forgetChanged();
			modifiedResources = new Set();

			for (const [fileName, read] of forgotten) {
				if (read.resource) {
					modifiedResources.add(fileName);
				}
			}

			return forgotten.size > 0;
		},
		release() {
			dependency.release();
		}
	};
}
