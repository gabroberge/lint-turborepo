import type ts from "typescript";

import type { TsConfigContext } from "../tsconfig";

export interface TypeScriptProject extends TsConfigContext {
	/** Resolve `moduleName` as imported from `containingFile`. */
	resolveModule(moduleName: string, containingFile: string): ts.ResolvedModuleWithFailedLookupLocations;
}
