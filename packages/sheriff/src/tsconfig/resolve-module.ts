import type ts from "typescript";

/** TypeScript's resolution of `moduleName` from a fixed containing file or directory. */
export type ResolveModule = (moduleName: string) => ts.ResolvedModuleWithFailedLookupLocations;
