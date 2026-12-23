import type { TypeScript } from "@gabroberge/typescript-workspace";
import { createRequire } from "node:module";

let typescript: TypeScript | undefined;

/**
 * The TypeScript the linted project installed, loaded on first use: it must
 * not load when the plugin is imported, nor when only syntactic rules lint.
 * Nodes, types and symbols of a program are read with this instance.
 */
export function loadedTypescript(): TypeScript {
	typescript ??= createRequire(import.meta.url)("typescript") as TypeScript;

	return typescript;
}
