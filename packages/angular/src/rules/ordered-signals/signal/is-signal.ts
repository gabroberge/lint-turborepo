import { initializerCalleeName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * Whether a field is initialized by a direct call to `signal`, with or
 * without type arguments and options. An access on the result and a call
 * through a namespace are not signals.
 */
export function isSignal(field: ESTree.PropertyDefinition): boolean {
	if (field.value?.type !== "CallExpression") {
		return false;
	}

	return initializerCalleeName(field.value) === "signal";
}
