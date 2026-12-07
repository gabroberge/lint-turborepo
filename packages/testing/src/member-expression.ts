import type { ESTree } from "@oxlint/plugins";

export interface MemberExpressionOverrides {
	computed?: boolean;
	optional?: boolean;
}

/** A bare `MemberExpression` node: `object.property`; `overrides` makes it computed (`object[property]`) or optional (`object?.property`). */
export function memberExpression(
	object: ESTree.Expression,
	property: ESTree.Expression | ESTree.IdentifierName,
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
