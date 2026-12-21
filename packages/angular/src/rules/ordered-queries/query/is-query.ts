import { initializerCalleeName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

const QUERY_FUNCTIONS = new Set([
	"contentChild",
	"contentChild.required",
	"contentChildren",
	"viewChild",
	"viewChild.required",
	"viewChildren"
]);

/**
 * Whether a field is a signal query: initialized by a direct call to
 * `viewChild`, `viewChildren`, `contentChild`, `contentChildren`, or the
 * `required` form of `viewChild` or `contentChild`, with or without type
 * arguments and options. An access on the result and a call through a
 * namespace are not queries.
 */
export function isQuery(field: ESTree.PropertyDefinition): boolean {
	if (field.value?.type !== "CallExpression") {
		return false;
	}

	const callee = initializerCalleeName(field.value);
	return callee !== null && QUERY_FUNCTIONS.has(callee);
}
