import type * as compilerCli from "@angular/compiler-cli";
import { createRequire } from "node:module";
import type typescript from "typescript";

export interface AngularCompiler {
	ngc: typeof compilerCli;
	ts: typeof typescript;
}

/**
 * Angular's compiler and the TypeScript it compiles with, as the module at
 * `from` resolves them. Throws when it resolves neither.
 */
export function loadCompiler(from: string): AngularCompiler {
	const require = createRequire(from);

	try {
		return {
			ngc: require("@angular/compiler-cli") as typeof compilerCli,
			ts: require("typescript") as typeof typescript
		};
	} catch (error) {
		throw new Error(
			"The typed Angular rules need @angular/compiler-cli and typescript: install them next to @angular/core.",
			{ cause: error }
		);
	}
}
