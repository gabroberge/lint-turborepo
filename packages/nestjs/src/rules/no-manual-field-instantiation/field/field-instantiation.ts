import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * The `new` expression that initializes an instance field or accessor, seen
 * through type-only wrappers such as `as`, `!` and `satisfies`. A `new`
 * nested anywhere else in the initializer is not the initializer.
 */
export function fieldInstantiation(element: ESTree.ClassElement): ESTree.NewExpression | null {
	if (element.type !== "PropertyDefinition" && element.type !== "AccessorProperty") {
		return null;
	}

	if (element.static || element.value === null) {
		return null;
	}

	const value = unwrapExpression(element.value);
	if (value.type !== "NewExpression") {
		return null;
	}

	return value;
}
