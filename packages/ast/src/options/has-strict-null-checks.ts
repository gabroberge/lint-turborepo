import type { CompilerOptions } from "typescript";

/** Whether the compiler options enable `strictNullChecks`, on their own or through `strict`. */
export function hasStrictNullChecks(options: CompilerOptions): boolean {
	return options.strictNullChecks ?? options.strict === true;
}
