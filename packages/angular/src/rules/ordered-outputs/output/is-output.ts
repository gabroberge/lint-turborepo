import { initializerCalleeName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

const OUTPUT_FUNCTIONS = new Set(["output", "outputFromObservable"]);

/**
 * Whether a field is a signal output: initialized by a direct call to
 * `output` or `outputFromObservable`, with or without type arguments and
 * options. An access on the result and a call through a namespace are not
 * outputs.
 */
export function isOutput(field: ESTree.PropertyDefinition): boolean {
	if (field.value?.type !== "CallExpression") {
		return false;
	}

	const callee = initializerCalleeName(field.value);
	return callee !== null && OUTPUT_FUNCTIONS.has(callee);
}
