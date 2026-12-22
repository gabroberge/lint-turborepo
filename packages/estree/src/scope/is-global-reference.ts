import type { ESTree, SourceCode } from "@oxlint/plugins";

import { variableInScope } from "./variable-in-scope";

/**
 * Whether `identifier` reads a global where it is written, such as `Symbol`
 * or `Promise`: no declaration of the file (variable, parameter, function,
 * class, import, or catch binding) binds its name on the way out. The
 * built-in globals that ESLint and TypeScript-ESLint register have no
 * definitions, so they are not declarations.
 */
export function isGlobalReference(sourceCode: SourceCode, identifier: ESTree.IdentifierReference): boolean {
	const variable = variableInScope(sourceCode.getScope(identifier), identifier.name);
	if (variable === null) {
		return true;
	}

	return variable.defs.length === 0;
}
