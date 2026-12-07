import type { Scope, Variable } from "@oxlint/plugins";

/**
 * The variable `name` refers to from `scope`: the declaration in the nearest
 * scope, walking `upper` outward. `null` when no scope declares it, as for an
 * undeclared global.
 */
export function variableInScope(scope: Scope | null, name: string): Variable | null {
	if (scope === null) {
		return null;
	}

	const variable = scope.set.get(name);
	if (variable !== undefined) {
		return variable;
	}

	return variableInScope(scope.upper, name);
}
