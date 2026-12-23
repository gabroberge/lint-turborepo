import type ts from "typescript";

import type { TypeScript } from "../typescript/type-script";

/**
 * A key that two sets of compiler options have in common when TypeScript
 * parses and binds a file the same way under both: the one its document
 * registry shares source files between language services by.
 */
export function parsingKey(typescript: TypeScript, options: ts.CompilerOptions): string {
	return typescript.createDocumentRegistry().getKeyForCompilationSettings(options);
}
