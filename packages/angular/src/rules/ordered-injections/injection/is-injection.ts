import { initializerCalleeName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * Whether a field is initialized by a direct call to one of `functionNames`,
 * such as `inject(Router)`, `inject<Token>(TOKEN)` or
 * `inject(Router, { optional: true })`. A member call and an access on the
 * result (`inject(Store).state`) are not injections.
 */
export function isInjection(field: ESTree.PropertyDefinition, functionNames: readonly string[]): boolean {
	if (field.value?.type !== "CallExpression") {
		return false;
	}

	const callee = initializerCalleeName(field.value);

	return callee !== null && functionNames.includes(callee);
}
