import { createRequire } from "node:module";

import type { TypeScript } from "./type-script";

let typescript: TypeScript | undefined;

/**
 * The TypeScript the linted project installed, loaded on first use: it must not load when the plugin is imported, nor
 * before a rule has a file to analyze.
 */
export function loadedTypescript(): TypeScript {
	typescript ??= createRequire(import.meta.url)("typescript") as TypeScript;

	return typescript;
}
