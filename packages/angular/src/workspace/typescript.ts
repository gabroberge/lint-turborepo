import type ts from "typescript";

import { angularCompiler } from "./compiler/angular-compiler";

/**
 * The TypeScript that made the types of the template contexts, loaded on
 * first use. A rule reads those types with it instead of importing
 * `typescript`, which must not load when the plugin is imported.
 */
export function typescript(): typeof ts {
	return angularCompiler().ts;
}
