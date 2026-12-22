import type { CompilerHost, CompilerOptions } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "../compiler/angular-compiler";
import type { WorkspaceFiles } from "../files/workspace-files";
import { parseSourceFile } from "./parse-source-file";
import { stampedReads } from "./stamped-reads";

export interface ProjectCompilerHost extends CompilerHost {
	getModifiedResourceFiles: () => Set<string>;
	readResource: (fileName: string) => string;
}

export interface ProjectHost {
	compilerHost: ProjectCompilerHost;
	/**
	 * Forget the files whose text changed since the compiler read them, so
	 * the next program reads them again. Gives whether any changed.
	 */
	forgetChangedFiles: () => boolean;
}

/** What the compiler read from a file: its source file, or nothing more than its text for a resource. */
interface CompilerRead {
	resource: boolean;
	sourceFile: ts.SourceFile | undefined;
}

/**
 * The host Angular's compiler reads a project through: the files of the
 * workspace, unsaved buffers included. It remembers what the compiler read,
 * and hands back the same source file while its text is unchanged, which is
 * what lets a program reuse the previous one.
 */
export function projectHost(options: CompilerOptions, files: WorkspaceFiles): ProjectHost {
	const reads = stampedReads<CompilerRead>(files.stamp);
	// Dependencies are read once: they change with an install, not with an edit.
	const dependencies = new Map<string, ts.SourceFile | undefined>();
	let modifiedResources = new Set<string>();

	const compilerHost: ProjectCompilerHost = {
		...angularCompiler().ts.createCompilerHost(options),
		getModifiedResourceFiles: () => modifiedResources,
		getSourceFile(fileName, languageVersion) {
			if (fileName.includes("/node_modules/")) {
				if (!dependencies.has(fileName)) {
					dependencies.set(fileName, parseSourceFile(files, fileName, languageVersion));
				}

				return dependencies.get(fileName);
			}

			const known = reads.get(fileName);
			if (known !== undefined) {
				return known.sourceFile;
			}

			const sourceFile = parseSourceFile(files, fileName, languageVersion);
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
		}
	};
}
