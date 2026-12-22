import type * as ngc from "@angular/compiler-cli";

import { angularCompiler } from "./compiler/angular-compiler";

/**
 * Angular's compiler that made the template contexts, loaded on first use.
 * A rule reads its values with it, such as `SymbolKind`, instead of
 * importing `@angular/compiler-cli`, which must not load when the plugin is
 * imported.
 */
export function compilerCli(): typeof ngc {
	return angularCompiler().ngc;
}
