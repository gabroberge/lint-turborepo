import { join } from "node:path";
import ts from "typescript";

import { fixtureDir } from "./fixture-dir";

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
 * property, that `tsc` emits for each class of the fixture's `forms.ts`, as
 * written in the emitted JavaScript and keyed by class name.
 */
export function emittedMetadata(): Record<string, string> {
	const forms = join(fixtureDir, "forms.ts");
	const program = ts.createProgram([forms], OPTIONS);

	let emitted = "";
	program.emit(program.getSourceFile(forms), (_, text) => {
		emitted = text;
	});

	return Object.fromEntries(
		[...emitted.matchAll(METADATA)].map(([, types = "", className = ""]) => [className, types])
	);
}
