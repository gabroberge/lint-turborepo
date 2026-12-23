import type { SourceFile, Symbol as TsSymbol, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * Whether the module `sourceFile` exports `symbol`, under any name: declared
 * there with `export`, or re-exported by name or with `export *`, through
 * any number of files. False for a file that is not a module.
 */
export function exportsSymbol(ts: TypeScript, checker: TypeChecker, sourceFile: SourceFile, symbol: TsSymbol): boolean {
	const module = checker.getSymbolAtLocation(sourceFile);
	if (module === undefined) {
		return false;
	}

	return checker.getExportsOfModule(module).some((exported) => {
		if ((exported.flags & ts.SymbolFlags.Alias) === 0) {
			return exported === symbol;
		}

		return checker.getAliasedSymbol(exported) === symbol;
	});
}
