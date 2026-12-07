import type { Scope } from "@oxlint/plugins";

/**
 * Whether `undefined` read from `scope` is the global value. Any declared
 * binding named `undefined` on the way up (variable, parameter, function,
 * class, import, catch binding, or implicit global assignment) shadows it.
 * The built-in global that ESLint registers has no definitions, so it does
 * not count as a shadow.
 */
export function isGlobalUndefined(scope: Scope): boolean {
	for (let current: Scope | null = scope; current !== null; current = current.upper) {
		const variable = current.set.get("undefined");
		if (variable !== undefined && variable.defs.length > 0) {
			return false;
		}

		const implicit = current.implicit?.set.get("undefined");
		if (implicit !== undefined) {
			return false;
		}
	}

	return true;
}
