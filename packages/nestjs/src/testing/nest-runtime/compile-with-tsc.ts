import { dirname } from "node:path";
import ts from "typescript";

import type { ModuleFormat } from "./module-format";

const MODULE_KINDS: Record<ModuleFormat, ts.ModuleKind> = {
	commonjs: ts.ModuleKind.CommonJS,
	esm: ts.ModuleKind.ESNext
};

/**
 * Compile `files`, the TypeScript files of one directory, into `outDir` with
 * `tsc`, as a Nest application is built: legacy decorators with their
 * metadata, one `.js` file per source. Type errors do not stop the emit.
 */
export function compileWithTsc(files: readonly string[], outDir: string, format: ModuleFormat): void {
	const [first = ""] = files;

	const program = ts.createProgram([...files], {
		emitDecoratorMetadata: true,
		experimentalDecorators: true,
		module: MODULE_KINDS[format],
		moduleResolution: ts.ModuleResolutionKind.Bundler,
		newLine: ts.NewLineKind.LineFeed,
		outDir,
		rootDir: dirname(first),
		skipLibCheck: true,
		strict: true,
		target: ts.ScriptTarget.ES2023,
		types: []
	});

	program.emit();
}
