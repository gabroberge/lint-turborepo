import { dirname, resolve } from "node:path";
import type { Program, SourceFile } from "typescript";

import { isInside } from "../files/is-inside";
import { nearestFile } from "../files/nearest-file";
import { readText } from "../files/read-text";
import { declaredEntryPoints } from "./declared-entry-points";
import type { EmitLayout } from "./entry-source-candidates";
import { entrySourceCandidates } from "./entry-source-candidates";

const DEFAULT_ENTRY_POINT = "index.js";

/**
 * The source files of `program` that are the entry points of the package
 * holding `file`: what the nearest `package.json` above it declares with
 * `main`, `module`, `types`, `typings` and `exports`, or `index.js` when it
 * declares none, each read as the source it is or is compiled from under the
 * `outDir` and `rootDir` of the program. Empty without a `package.json`, and
 * when no entry point is a source of the program.
 *
 * `null` when the entry points cannot be told: a manifest that cannot be
 * read, an `exports` pattern, or an entry point of `outDir` whose source is
 * not found: none is at the same place under `rootDir`, or the program
 * declares no `rootDir`.
 */
export function packageEntrySources(program: Program, file: string): SourceFile[] | null {
	const manifest = nearestFile(dirname(file), "package.json");
	if (manifest === null) {
		return [];
	}

	const declared = declaredEntryPoints(parsed(manifest));
	if (declared === null) {
		return null;
	}

	const { outDir, rootDir } = program.getCompilerOptions();
	const layout: EmitLayout = { outDir, rootDir };
	const targets = entryPoints(declared).map((target) => resolve(dirname(manifest), target));
	const sources = targets.map((target) => entrySource(program, target, layout));
	if (targets.some((target, index) => sources[index] === undefined && isBuilt(layout, target))) {
		return null;
	}

	return [...new Set(sources.filter((source) => source !== undefined))];
}

function entryPoints(declared: readonly string[]): readonly string[] {
	if (declared.length === 0) {
		return [DEFAULT_ENTRY_POINT];
	}

	return declared;
}

function entrySource(program: Program, target: string, layout: EmitLayout): SourceFile | undefined {
	return entrySourceCandidates(target, layout)
		.map((candidate) => program.getSourceFile(candidate))
		.find((source) => source?.isDeclarationFile === false);
}

function isBuilt(layout: EmitLayout, target: string): boolean {
	return layout.outDir !== undefined && isInside(layout.outDir, target);
}

function parsed(manifest: string): unknown {
	try {
		return JSON.parse(readText(manifest) ?? "null");
	} catch {
		return null;
	}
}
