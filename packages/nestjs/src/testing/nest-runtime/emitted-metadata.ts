import ts from "typescript";

const OPTIONS: ts.CompilerOptions = {
	emitDecoratorMetadata: true,
	experimentalDecorators: true,
	module: ts.ModuleKind.ESNext,
	moduleResolution: ts.ModuleResolutionKind.Bundler,
	newLine: ts.NewLineKind.LineFeed,
	skipLibCheck: true,
	strict: true,
	target: ts.ScriptTarget.ES2023,
	types: []
};

const METADATA = /__metadata\("design:(?:paramtypes|type)", (.+)\)\n\], (\w+)/gu;

/**
 * The `design:paramtypes` of the constructor, or the `design:type` of the
 * decorated property, that `tsc` emits for each class of `file`, as written
 * in the emitted JavaScript and keyed by class name. A class is expected to
 * have one or the other. `options` override the strict options of a Nest
 * build. Type errors do not stop the emit.
 */
export function emittedMetadata(file: string, options: ts.CompilerOptions = {}): Record<string, string> {
	const program = ts.createProgram([file], { ...OPTIONS, ...options });

	let emitted = "";
	program.emit(program.getSourceFile(file), (_, text) => {
		emitted = text;
	});

	return Object.fromEntries(
		[...emitted.matchAll(METADATA)].map(([, types = "", className = ""]) => [className, types])
	);
}
