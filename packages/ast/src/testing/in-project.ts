import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";

const OPTIONS: ts.CompilerOptions = {
	module: ts.ModuleKind.ESNext,
	moduleResolution: ts.ModuleResolutionKind.Bundler,
	noEmit: true,
	strict: true,
	target: ts.ScriptTarget.ES2023,
	types: []
};

/**
 * What `read` gives for a program over `files`, each keyed by its name and
 * written to a directory that lasts for the call. `sourceOf` gives the
 * source file of a name; it throws for a name that is not one of `files`.
 */
export function inProject<Result>(
	files: Readonly<Record<string, string>>,
	read: (program: ts.Program, sourceOf: (name: string) => ts.SourceFile) => Result
): Result {
	return withTemporaryDirectory(tmpdir(), files, (directory) => {
		const paths = Object.keys(files).map((name) => join(directory, name));
		const program = ts.createProgram(paths, OPTIONS);

		return read(program, (name) => {
			const sourceFile = program.getSourceFile(join(directory, name));
			if (sourceFile === undefined) {
				throw new Error(`inProject: ${name} is not in the program`);
			}

			return sourceFile;
		});
	});
}
