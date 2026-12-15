import { dirname } from "node:path";
import ts from "typescript";

import { tsConfigContext } from "../tsconfig";
import type { TypeScriptProject } from "./typescript-project";

/**
 * The aliases, root and module resolution of the project configured by `tsConfigPath`.
 *
 * Sheriff resolves imports with TypeScript's default compiler options plus the `baseUrl` of the config chain: it does
 * not apply the config's own `compilerOptions`. That is reproduced here, so both resolve the same files.
 */
export function createTypeScriptProject(tsConfigPath: string): TypeScriptProject {
	const context = tsConfigContext(tsConfigPath);
	const compilerOptions: ts.CompilerOptions = {};

	if (context.baseUrl !== undefined) {
		// eslint-disable-next-line @typescript-eslint/no-deprecated -- Sheriff resolves imports relative to `baseUrl`.
		compilerOptions.baseUrl = context.baseUrl;
	}

	const cache = ts.createModuleResolutionCache(dirname(tsConfigPath), (fileName) => fileName, compilerOptions);

	return {
		...context,
		resolveModule(moduleName, containingFile) {
			return ts.resolveModuleName(moduleName, containingFile, compilerOptions, ts.sys, cache);
		}
	};
}
