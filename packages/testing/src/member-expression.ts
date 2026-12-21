import type { ESTree } from "@oxlint/plugins";

export interface MemberExpressionOverrides {
	computed?: boolean;
	optional?: boolean;
}

/**
 * A bare `MemberExpression` node: `object.property`, or `object.#property` for a private name; `overrides` makes it
 * computed (`object[property]`) or optional (`object?.property`).
 */
export function memberExpression(
	object: ESTree.Expression,
	property: ESTree.Expression | ESTree.IdentifierName | ESTree.PrivateIdentifier,
	overrides: MemberExpressionOverrides = {}
): ESTree.MemberExpression {
	return {
		computed: false,
		object,
		optional: false,
		property,
		type: "MemberExpression",
		...overrides
	} as unknown as ESTree.MemberExpression;
}
