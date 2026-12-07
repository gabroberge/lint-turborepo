import type { Scope } from "@oxlint/plugins";

import { variableInScope } from "./variable-in-scope";

/**
 * Whether `undefined` read from `scope` is the global value. Any declared
 * binding named `undefined` on the way out (variable, parameter, function,
 * class, import, or catch binding) shadows it. The built-in global that
 * ESLint and TypeScript-ESLint register has no definitions, so it is not a
 * shadow.
 */
export function isGlobalUndefined(scope: Scope): boolean {
	const variable = variableInScope(scope, "undefined");
	if (variable === null) {
		return true;
	}

	return variable.defs.length === 0;
}
