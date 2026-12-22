import { readText } from "@gabroberge/typescript-workspace";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";

import { manifestScripts } from "./manifest-scripts";

const SCRIPT = /\.[cm]?js$/u;

/**
 * The JavaScript files of the package at `root` that may hold its compiled
 * code: every one in a directory of a script its `package.json` names. A
 * bundle is split in chunks that sit next to its entry points.
 */
export function packageScripts(root: string): string[] {
	const directories = new Set(manifestScripts(manifestOf(root)).map((script) => dirname(join(root, script))));

	return [...directories].flatMap((directory) => scriptsIn(directory));
}

/** The content of the `package.json` of the package at `root`, or `undefined` when it cannot be read. */
function manifestOf(root: string): unknown {
	try {
		return JSON.parse(readText(join(root, "package.json")) ?? "null");
	} catch {
		return undefined;
	}
}

/** The JavaScript files of `directory`, or none when it cannot be read. */
function scriptsIn(directory: string): string[] {
	try {
		return readdirSync(directory)
			.filter((name) => SCRIPT.test(name))
			.map((name) => join(directory, name));
	} catch {
		return [];
	}
}
