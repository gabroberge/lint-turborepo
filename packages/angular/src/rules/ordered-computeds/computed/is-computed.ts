import { initializerCalleeName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * Whether a field is initialized by a direct call to `computed`, with or
 * without type arguments and options. An access on the result and a call
 * through a namespace are not computeds.
 */
export function isComputed(field: ESTree.PropertyDefinition): boolean {
	if (field.value?.type !== "CallExpression") {
		return false;
	}

	return initializerCalleeName(field.value) === "computed";
}
