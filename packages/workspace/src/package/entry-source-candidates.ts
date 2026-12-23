import { join, relative } from "node:path";

import { isInside } from "../files/is-inside";

/** Where a project writes what it compiles, and the directory its sources are laid out from. */
export interface EmitLayout {
	/** The `outDir` of the project, an absolute path, when it has one. */
	outDir: string | undefined;
	/** The `rootDir` of the project, an absolute path, when it declares one. */
	rootDir: string | undefined;
}

const SCRIPT_EXTENSION = /(?:\.d)?\.[cm]?[jt]sx?$/u;
const SOURCE_EXTENSIONS = [".ts", ".tsx", ".mts", ".cts"];

/**
 * The TypeScript files an entry point of a package may be compiled from, as
 * absolute paths: for a file of `outDir`, the files at the same place under
 * `rootDir`; for any other file, a source included, the files beside it.
 * One path per source extension, whatever the extension of `target`. None
 * for a file of `outDir` in a project that declares no `rootDir`: where its
 * source is cannot be told.
 */
export function entrySourceCandidates(target: string, layout: EmitLayout): string[] {
	const location = sourceLocation(target, layout);
	if (location === null) {
		return [];
	}

	const stem = location.replace(SCRIPT_EXTENSION, "");

	return SOURCE_EXTENSIONS.map((extension) => `${stem}${extension}`);
}

function sourceLocation(target: string, layout: EmitLayout): string | null {
	if (layout.outDir === undefined || !isInside(layout.outDir, target)) {
		return target;
	}

	if (layout.rootDir === undefined) {
		return null;
	}

	return join(layout.rootDir, relative(layout.outDir, target));
}
