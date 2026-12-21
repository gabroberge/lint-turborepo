import { initializerCalleeName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * Whether a field is initialized by a direct call to `linkedSignal`, in its
 * callback or options form. An access on the result and a call through a
 * namespace are not linked signals.
 */
export function isLinkedSignal(field: ESTree.PropertyDefinition): boolean {
	if (field.value?.type !== "CallExpression") {
		return false;
	}

	return initializerCalleeName(field.value) === "linkedSignal";
}
