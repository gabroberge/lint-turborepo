import { initializerCalleeName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

const INPUT_FUNCTIONS = new Set(["input", "input.required", "model", "model.required"]);

/**
 * Whether a field is a signal input: initialized by a direct call to
 * `input`, `model`, `input.required` or `model.required`, with or without
 * type arguments and options. An access on the result, another member of
 * `input`, and a call through a namespace are not inputs.
 */
export function isInput(field: ESTree.PropertyDefinition): boolean {
	if (field.value?.type !== "CallExpression") {
		return false;
	}

	const callee = initializerCalleeName(field.value);
	return callee !== null && INPUT_FUNCTIONS.has(callee);
}
