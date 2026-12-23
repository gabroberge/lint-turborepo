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

/** The last `__metadata` call of a `__decorate` list, whose types `tsc` may write on several lines. */
const METADATA = /__metadata\("design:(?:paramtypes|type)", ((?:(?!__metadata).)+?)\)\n\], (\w+)/gsu;

const LINE_BREAK = /\s*\n\s*/gu;

/**
 * The `design:paramtypes` of the constructor, or the `design:type` of the
 * decorated property, that `tsc` emits for each class of `file`, as written
 * in the emitted JavaScript, on one line, and keyed by class name. A class
 * is expected to have one or the other. `options` override the strict
 * options of a Nest build. Type errors do not stop the emit.
 */
export function emittedMetadata(file: string, options: ts.CompilerOptions = {}): Record<string, string> {
	const program = ts.createProgram([file], { ...OPTIONS, ...options });

	let emitted = "";
	program.emit(program.getSourceFile(file), (_, text) => {
		emitted = text;
	});

	return Object.fromEntries(
		[...emitted.matchAll(METADATA)].map(([, types = "", className = ""]) => [
			className,
			types.replaceAll(LINE_BREAK, " ")
		])
	);
}
