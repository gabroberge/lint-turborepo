import type { TypeScript } from "@gabroberge/typescript-ast";
import { createRequire } from "node:module";

let typescript: TypeScript | undefined;

/**
 * The TypeScript the linted project installed, loaded on first use: it must
 * not load when the plugin is imported, nor when no rule has a file to parse.
 */
export function loadedTypescript(): TypeScript {
	typescript ??= createRequire(import.meta.url)("typescript") as TypeScript;

	return typescript;
}
