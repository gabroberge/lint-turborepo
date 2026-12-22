import type { AngularCompiler } from "./load-compiler";
import { loadCompiler } from "./load-compiler";

let compiler: AngularCompiler | undefined;

/**
 * Angular's compiler and the TypeScript it compiles with, loaded on first
 * use: they must not load when the plugin is imported, since Oxlint loads the
 * plugin too. Resolving them from the plugin gives the versions the project
 * installed.
 */
export function angularCompiler(): AngularCompiler {
	compiler ??= loadCompiler(import.meta.url);

	return compiler;
}
