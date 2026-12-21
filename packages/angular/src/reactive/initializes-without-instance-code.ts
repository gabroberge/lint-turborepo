import { instanceReferences, isInlineFunction } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * Whether initializing a field with a reactive call such as `computed()` runs
 * no code that can reach the instance. Angular runs a callback written inline
 * on first read, not when the field initializes, so it may read anything.
 * Every other argument is evaluated during initialization and must not use
 * the instance's `this` or `super`: it could read another reactive field and
 * run its callback before the fields that callback reads exist.
 */
export function initializesWithoutInstanceCode(field: ESTree.PropertyDefinition): boolean {
	if (field.value?.type !== "CallExpression") {
		return false;
	}

	const [callback, ...rest] = field.value.arguments;
	if (!isInlineFunction(callback)) {
		return false;
	}

	return rest.every((argument) => instanceReferences(argument).length === 0);
}
